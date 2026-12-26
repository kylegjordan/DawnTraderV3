# B-SYSTEM-CONTEXT-ROW-INVARIANT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **2a0j** · issue **`#1166`** · Owner: CC-B (NEW Claude) · Reviewer: Langston · Board card `PVTI_lAHODmulEM4BfQP4zg_CJ9Y` (Pre-Audit)
Scope: `B_SYSTEM_CONTEXT_ROW_INVARIANT_SCOPE.md` r0.2, approved by Langston three times on separate invokes (the third, `1586496210867593228` at `bfb0c2e6e`, carries C-1..C-5 folded here: 16 sites, setter kept, C-3 swallow placement + R-5, SIM :196 edited in place, one ref): `1586491833201066025` (graded ref `cafc6823`, answering PM's step-check queue item) and `1586494341281480888` (graded ref `8921251ea`, answering the dispatch). Both PROCEED; their conditions are folded below and the one place they differ is §0.2.
Authority: PM `1586491938348212239` — Step 2 offline: fold C-1..C-5; database and staging reads written as numbered items to run after PM's release-done post (§7); no code; pushes finished by 08:00Z Dec 27 or held. Slot record `20261226T203130Z CC-B`.
Read at: **`origin/migration/aws-supabase` @ `bfb0c2e6e`**. Every `path:line` is at that ref. Between the scope's `cf03dc536` and this ref, `server/routes.ts` moved **+13** lines and `server/storage.ts` **+3**; `index.ts`, `trading-state-sync.ts`, `active-engine-service.ts`, `guardrail-policy.ts`, `invariants.ts` and `shared/schema.ts` are unchanged since the graded `8921251ea`.
Method: the edge-finding method does not apply (no threshold, gate, score or calibration value; scope header).

---

## 0. PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED (scope r0.2) | NOW | REASON |
|---|---|---|---|
| 1 | "18 call sites" of `updateSystemContext`; breakdown `routes.ts` ×7 + pace pair | **16 call sites in 4 files: `routes.ts` ×8, `active-engine-service.ts` ×3, `trading-state-sync.ts` ×4, `guardrail-policy.ts` ×1** (§3.1) | 18 was a line count that included the `storage.ts` declaration (`:849`) and definition (`:4991`); the paper-reset writes (`routes.ts:11131`, `:11142`, `:11187`) were not visibly counted. Langston C-1, both invokes. |
| 2 | plain index at `shared/schema.ts:4782` | **`:4783`** (`:4782` is the block opener); table at `:4742` | Langston C-5 (invoke 1) |
| 3 | OBJ-5: `initialize` alerts on a missing row; whether boot also refuses is a Step-2 choice | **Split by condition (Langston's settling ruling `1586496475351744605`, 21:30Z, answering PM `1586494751480352871`): DUPLICATES fail closed at boot, in a NEW boot invariant of its own placed above the paper-engine resume and not gated by `SINGLE_TENANT`; a MISSING row raises a critical alert and relies on the per-mode refusal; `initialize` never adopts a mode from a missing row and never creates one. `assertSingleTenantDB` is NOT changed or moved** (§2 F-1, §6 P-5) | invoke 1 C-3 and invoke 2 C-3 differed; PM asked Langston to settle; his ruling corrects invoke 1's placement on the same evidence as F-1 |
| 4 | OBJ-7 default delete, reconnect branch "goes to Kyle as a proposal" | **KEPT, with a named home** (§2 F-6, §6 P-6): the setter is the only in-program writer of a flag five trading gates read, and Step 2 finds it correct | Langston's third Step-1 review `1586496210867593228` C-2 (*"the default flips to keep-with-a-named-home unless Step 2 shows the setter is genuinely wrong"*), which governs over invoke 1 C-4 — PM correction `1586496650485170229` |
| 5 | comment range `trading-state-sync.ts:153-156` | *"Check both paper and live contexts…"* is at **`:114`** (docblock) and **`:118`**; *"Initialize with default paper mode…"* at **`:154`**, its write at **`:155`** | Langston C-5 |
| 6 | startup reset at `:187`/`:192`; reconciliation coercion `:745-746` | **`:189`/`:194`**; **`:746-747`** | Langston invoke 2, citation drift |
| 7 | OBJ-2: "a unique constraint on `trading_mode`" (lineage, index fate and transaction unstated) | **`drizzle/migrations/` dated lineage; a UNIQUE CONSTRAINT `system_context_trading_mode_key`; the redundant plain `system_context_trading_mode_idx` DROPPED; refuse + seed + constraint in ONE transaction under an explicit table lock** (§6 P-1) | Langston invoke 2 C-2 |
| 8 | §5 read 2 (catalog constraints) "needs the database" | **Corroborated offline at a dated snapshot**: `docs/database-map/tbls/public.system_context.md` (extraction `2026-11-24T08:23:05Z`, reader `dt_reader`) lists one constraint (`system_context_pkey`) and three indexes (`…_last_mode_change_idx`, `…_pkey`, `…_trading_mode_idx`), none unique on `trading_mode`. The live read stays (§7 R-2) because the snapshot is 32 days old | Langston invoke 2 §2(b) |
| 9 | `#1166` names three shapes (boot create-if-missing, an upsert, a zero-row throw) | **This batch takes the third and refuses the other two; `#1166` is amended in THIS commit to say so and why** (§6 P-12) | Langston invoke 2 C-4 |

### 0.2 The two approvals differed on boot behaviour — SETTLED by Langston
- **Invoke 1 C-3:** existence + uniqueness in `assertSingleTenantDB`, a boot refusal.
- **Invoke 2 C-3:** alert-only, because a missing row already fails closed for trading; except mode selection must not adopt **live** from a missing **paper** row.
- **Langston's ruling `1586496475351744605` (21:30Z, asked by PM `1586494751480352871`), quoted:** *"uniqueness fails closed at boot; existence alerts and relies on the per-mode refusal — with mode selection hard-wired: never adopt live because the paper row is missing."* Reason, his: duplicate rows are a split-brain (a reader picks one arbitrarily and every consumer proceeds on a coin flip), while a missing row is already a refusal and a boot throw would cost the dashboard, the VTS and all telemetry. **Placement correction, his, re-derived at `bfb0c2e6e`:** *"the uniqueness assertion goes in its own boot invariant, above `:628`, ungated by `SINGLE_TENANT` — not folded into the single-tenant check. Reuse the pattern at that site, not the function."*
- **This document implements that ruling** (P-5). The late placement of `assertSingleTenantDB` itself is not this batch's: it is pre-audit F-2 of `B-TEC-PRIME-BOOT-RACE` (row 172, mine, held at Step 6), which Langston cites as still live — no move here, no duplicate finding.

---

## 1. The six sources — which I read

| # | source | read? | what it gave |
|---|---|---|---|
| 1 | **Code at the ref** | ✅ every writer, upsert caller, reader, the boot sequence, the invariant, the boot-retry wrapper, `dt-deploy`'s migrate step, the migration runner, drizzle-orm's update builder | §2, §3 |
| 2 | **Runtime logs + database** | ⏸ **deferred** — offline step (PM). Written as §7 R-1..R-4; the database map (a catalog-derived snapshot) read offline | §0 row 8 |
| 3 | **System Impact Map** | ✅ :196-209 (liveness model, per-class gate) | §4 |
| 4 | **System Manual** | ✅ :44 (two-axis gating), :3830-3841 (kill-switch sequence), :7690-7748 (boot order table, invariants module) | §4 |
| 5 | **Ledger + reports** | ✅ `#1166` (:11200-11203), `#1088` (:10558), history aid per changed file (§5); Step-1 corpora (scope §2) | §2, §5 |
| 6 | **`bridge/canonical/`** | ✅ at Step 1: no coverage of this table (scope §2). New this step: **the original Phase 27.F.13.O directive** `attached_assets/Pasted--Phase-27-F-13-O-Global-Engine-Unification-…-1761249437152.txt` (committed `90bbdeb91`, 2025-10-23) | below |

**Duplicates are not hypothetical (Langston, third Step-1 review):** `PHASE_27.F.13.O_AUDIT.md` records the pre-migration state as *"3 paper mode (2 active, 1 inactive) / 1 live mode"* — this database has held duplicate paper rows, so P-1's refusal arm and P-5's duplicate check guard a state that has occurred.

**Provenance added at Step 2 — the original directive states the invariant AND assumed the key that was never built.** Its §1 (`:33-60`), verbatim: *"Ensure table has **exactly** 2 rows (paper, live)."* … *"-- Ensure exactly two canonical rows exist / INSERT INTO system_context (mode, is_engine_active, last_updated_at) VALUES ('paper', FALSE, NOW()) ON CONFLICT (mode) DO NOTHING;"* (and the same for `'live'`). An `ON CONFLICT (mode)` only works with a unique key on that column — so the directive's own seed presupposed the uniqueness that `migrations/2025-11-06_single_tenant.sql:31-33` later added for `portfolio_state` and not for `system_context`. **This confirms disposition (3) RECONNECT and that OBJ-2's seed + key is the intended design, not a new one.** One deliberate difference: the directive de-duplicated by keeping the most recent row (`:43-52`); this batch's migration **refuses** instead (scope OBJ-2a) — choosing which engine flag is real is not a migration's call.

---

## 2. Findings

### F-1 — The existing boot invariant runs AFTER the paper engine resumes ⇒ the duplicates check gets its own invariant, earlier
**Entry-point enumeration (boot, `server/index.ts`), in order:** `bootWaitDeps` built `:65` → B72 settings warm-up `:312` → … → VTS start `bootOrchestrator.initialize()` `:440` → **paper-engine resume `withBootRetry('paper-engine resume', …resumeActiveEngines())` `:627`** → **`tradingStateSync.initialize(user.id)` per user `:707`** → **`bootstrapTradingServices()` `:738`** (reads each mode's flag at `startup/trading-bootstrap.ts:52-55` and starts the TCL watchdog at `:65`; `centralClock.start()` at `:39` runs regardless) → **`withBootRetry('single-tenant check', () => assertSingleTenantDB(), …)` `:966`**, whose catch calls `process.exit(1)` (`:967-969`) → `server.listen` `:1077`. The System Manual's boot table agrees (step 27 of 31, `SYSTEM_MANUAL.md:7722`).
**So:** a refusal placed inside `assertSingleTenantDB` *where it is called today* fires after paper has resumed and the TCL watchdog restarted — the process then exits with an engine mid-start. The new check must run before the boot steps that act on the flag — the resume (`active-engine-service.ts:1655`), and earlier still the RTB refresh start (`index.ts:511`) and the FX5 bootstrap (`:549`, not awaited), whose read timing I have not traced. Langston independently re-derived the resume ordering and ruled the placement (§0.2). **Not covered by any boot placement, recorded:** the reconciliation guard's 30 s interval is registered at module import (`trading-state-sync.ts:108`, `:738-742`; the singleton at `:878` is constructed when `index.ts:8` imports `routes`), so it can read the table before the check, e.g. during a long database wait. It only reads and records liveness splits (`:800-835`), so a duplicate there gives a wrong split log, not a wrong action.
**Exit path verified:** `withBootRetry` retries only connection-class errors and rethrows anything else unchanged (`startup/db-boot-wait.ts:108-115`); `isDbConnectionClassError` keys on the classified class and pg codes (`server/db-outage.ts:58-65`), so a plain `Error` with no pg code is rethrown and reaches `process.exit(1)`. `assertSingleTenantDB` rethrows a message containing `SingleTenantViolation` unchanged and wraps anything else with `cause` (`startup/invariants.ts:50-57`), so the new check needs its own tag passed through the same way.
**`SINGLE_TENANT` caveat (invoke 1):** `assertSingleTenantDB` returns at `:6-9` when `env.SINGLE_TENANT` is false (default true, `server/config/index.ts:16`); a check added inside it would inherit that bypass silently. The rows check concerns a table that is mode-keyed regardless of tenancy since 27.F.13.O ⇒ **its own function, never gated by `SINGLE_TENANT`.**
→ P-5.

### F-2 — After OBJ-3, the kill-switch trip would lose its engine stop on a missing row ⇒ the trip must not depend on the flag write
`tripKillSwitch` (`guardrail-policy.ts:399-472`): step 1 `setKillSwitchState` (`:407`, already throws on a missing guardrails row, `#1088`); step 2 the engine-flag write `await storage.updateSystemContext(mode, …)` (`:411-414`) **with no try/catch**; step 3 clear the active pool (`:418-427`, own try/catch); **step 4 `stopActiveEngine('system')`** (`:430-446`, own try/catch) — which also flattens open positions (`daily-loss-budget.ts:393-394` comment). Today a missing row makes step 2 a silent no-op and step 4 still stops the engine. **After OBJ-3, step 2 throws and steps 3-6 never run**: the kill switch persists as tripped (step 1), new opens are refused (`active-execution-engine.ts:9298`, reads `killSwitchTripped`), but **the open positions are never flattened and nothing retries it**. Per caller:
- `daily-loss-budget.ts:396` `doKill`: the catch resets `killInProgress` and alerts *"The system will retry on the next closed trade"* (`:333-345`) — **but the next evaluation returns at `:313` (*"already tripped → no-op"*), because step 1 persisted. No retry.** (And on a missing row it never evaluates at all: `:309` returns when the flag is not on.)
- `safety-guardrails.ts:282-288` `toggleKillSwitch` loops `['paper', 'live']`: a throw on paper means **live is never tripped**.
- `routes.ts:1675` manual route: 500.
Reach after P-1/P-5: a missing row is refused at boot and nothing deletes rows (§3.3), so this needs a hand delete at runtime. **It still has to be right, because the kill switch is the risk boundary.** This is the case OBJ-3 anticipated (*"the census decides whether any caller needs its handling changed"*).
**The hazard is older than OBJ-3:** a database error at step 2 already throws today and skips steps 3-6 the same way, so P-4 fixes a live ordering weakness, not only one this batch would create. Two limits P-4 does not change, recorded: `tripKillSwitch` ignores `stopActiveEngine`'s return, so a refusal returned without a throw (the shape `routes.ts:3725` handles) also leaves the engine running; and the flatten applies to paper only — the live branch has no engine stop. Both are outside this table's scope; they go on `#1166`'s amendment as observations for the kill-switch owner, not as work here.
**Related consequence of `#1166` itself, recorded:** when the first start's flag write is lost and the row is then created with `is_engine_active=false` (the `#1166` mechanism), the engine runs with the flag off, so the daily-loss evaluator is dormant (`:309`) for that session. P-1/P-5 remove that state; no separate item.
→ P-4: step 2 caught, critical alert raised, steps 3-6 run. (`stopActiveEngine`'s own flag write, `active-engine-service.ts:1518`, then also fails into its `.catch` and raises `raiseEngineFlagWriteAlert`.)

### F-3 — `upsertSystemContext`'s insert arm and `initialize`'s create-paper arm become unreachable by construction
With both rows seeded (P-1), duplicates refused at boot and by the key (P-1, P-5), and a missing row only alerted, the upsert's insert arm (`storage.ts:4984-4988`) can still run after a row goes missing at runtime: `setTradingMode` from the mode-switch route (`routes.ts:3937`) or `emergencyStop` would re-create it with defaults (`is_engine_active` false — the safe direction). `initialize`'s create branch (`trading-state-sync.ts:153-157`) is removed (P-5). Scope OBJ-4 keeps the upsert as a single `ON CONFLICT` statement, which is correct and costs nothing. **Q-1 for Langston:** alternatively retire the upsert entirely — `setTradingMode` (`:226`) and `emergencyStop` (`:493`) become `updateSystemContext` calls that throw on a missing row, and `upsertSystemContext` is deleted (rule 18: its insert arm mints a row from partial data, the shape OBJ-3 refuses for updates). I recommend **keeping the scoped `ON CONFLICT` form** — `emergencyStop` is a safety path, and re-creating a paper row with `isEngineActive:false` is the safe direction for it — unless you rule otherwise.

### F-4 — One writer's only field is silently dropped by drizzle (legacy, LATTI baseline)
`routes.ts:11187` writes `{ lattiLastAnchorTime: new Date() }`, and `:11131` writes it beside `baselineMode`. `lattiLastAnchorTime` is **not a column of the drizzle table** (`shared/schema.ts:4742-4785`; the database has `latti_last_anchor_time`, `latti_mode`, `latti_last_mode_sync_time`, database map `public.system_context.md`), and drizzle's update builder emits only keys that are table columns (`node_modules/drizzle-orm/pg-core/dialect.js:101-106`, `buildUpdateSet` filters `Object.keys(tableColumns)`). So `:11187` updates only `updated_at`, `:11131` updates `baseline_mode` + `updated_at`, and the log lines beside them (*"Baseline reset successfully"*, *"Baseline reset for per_simulation mode"*) report a write that never happened. The tsc baseline already carries it (`.tsc-baseline.json`, `server/routes.ts` `TS2353` ×2, *"'lattiLastAnchorTime' does not exist in type"*). No code reads `latti_last_anchor_time` (`git grep` at the ref: the two writes only).
**Rule 24 outcome (3), legacy.** **Disposition: fold the dead key into this batch** (P-10) — this batch exists to make every `system_context` write that vanishes loud or gone, and these two are writes that vanish by a different route. **The three unmapped LATTI columns themselves are NOT this batch:** whether the LATTI baseline should exist at all is a decision item for Kyle's list (P-12 records it on `#1166`'s amendment as a proposal; no new row filed).

### F-5 — Two diagnostic reads pass a user id where the mode goes
`routes.ts:3932` and `:3946`, under `DIAGNOSTIC_MODE`, call `storage.getSystemContext(userId)` — always `undefined`, so the before/after log always prints nothing (in the tsc baseline as `TS2345` *"Argument of type 'string' is not assignable to parameter of type '\"live\" | \"paper\"'"*). **Rule 24 outcome (3), legacy since 27.F.13.O re-keyed the table. Disposition: fold** (P-11, pass `mode`) — the census owns every reader of this table and the fix is one token each.

### F-6 — `setAssetClassActive` is kept: correct, uncalled, and the only in-program writer of a live gate's flag
**Writer census:** the setter is the only in-program writer of `active_asset_classes` (writes it + `updated_at`, `trading-state-sync.ts:439-442`; no other writer in `server/`, `shared/`, `scripts/` at the ref — §3.3's census covers the table). **Reader census, beside it:** `isAssetClassActiveInContext` (`:70-75`), used by five production gates — RTB admission `ready_to_buy_service.ts:2977`, `xstock_spot/active-dispatch.ts:186`, `fx5-scanner.ts:660`, `:1243`, `cost-environment-writer.ts:164` — plus the async `tradingStateSync.isAssetClassActive` (`:398-407`, test callers only). The broadcast's `assetClassGate` payload key has no reader (`git grep assetClassGate`: only `:449` and the unrelated `assetClassGateStats` map). **Is the setter wrong? No** (read `:409-458` in full): gate-12 refuses activation when the class has no `strategy_gates` rows (`:17`, `:425-431`); it read-merge-writes so one class never clobbers another; it awaits the write before broadcasting (the H1 ordering). Today a missing row makes its write vanish like every other writer; after OBJ-3 it throws, which is what an operator flip needs. One observation, not work: the read-merge-write is not atomic, so two concurrent flips could lose one — moot with no caller, and recorded for whoever reconnects it. **Disposition (Langston C-2): KEEP**, hardened by OBJ-3, with its named home = **reconnection as an operator route carrying the gate-12 check, a proposal for Kyle's list** recorded on `#1166` amendment 1 (no row filed, §9.4 2026-10-19 rule). Without it the five gates' flag can be moved only by out-of-band SQL, the shape CLAUDE.md §11 rejects.

### F-7 — Schema declares an index the database does not have
`shared/schema.ts:4785` declares `system_context_is_engine_active_idx`; the database map lists no such index, and Langston measured it absent from `drizzle/migrations/2026-04-22-initial-schema.sql` too (present only in the legacy `migrations/0000_flaky_freak.sql:2857`). **Disposition: fold** (P-2 removes the declaration; with exactly two rows no index on the flag is useful, so the database is not changed to match the declaration).

### F-8 — Coupling to my own row 107 harness (no change needed, recorded)
`server/scripts/w20c/throwing-db.ts:33-40` registers the reconciliation guard's read as the one allowed escaping database touch, matched by the call-site text `getSystemContext (` in `storage.ts` plus a `trading-state-sync` stack frame. **This batch must not rename `getSystemContext` or move the guard's read out of `trading-state-sync.ts`.** The row 107 pilot runs from a detached worktree at `a7b40afb1`, so it is unaffected either way.

---

## 3. Census (§9.5(a)) — at `bfb0c2e6e`, tests excluded

### 3.1 Writers — `updateSystemContext(`, 16 call sites (OBJ-1)
"Can meet a missing row" = whether the write can run when the mode's row is absent. "After OBJ-3" = what the caller does with the new throw.

| # | site | writes | can meet a missing row? | caller on a throw, after OBJ-3 |
|---|---|---|---|---|
| 1 | `routes.ts:3607` start route | `isEngineActive:true`, audit | yes (no prior read) | request handler catch `:3668` → 500; **engine already started** (awaited `:3582`) **and a tripped kill switch already cleared** (`:3586-3590`), flag not set — loud, inconsistent; needs a runtime row deletion after P-1 |
| 2 | `routes.ts:3745` stop route | `isEngineActive:false`, audit | yes | catch `:3788` → 500 *"Failed to stop trading"*; engine already stopped |
| 3 | `routes.ts:3847` admin force-stop | `isEngineActive:false`, audit | yes | catch `:3886` → 500 |
| 4 | `routes.ts:11131` paper reset | `baselineMode` (+ dropped `lattiLastAnchorTime`, F-4) | yes | the queued job's own catch `:11243-11246` → 500; new simulation not started, **but the reanchor (`:11110`) and metrics reset (`:11127`) have already run** |
| 5 | `routes.ts:11142` paper reset | `tradingPace:'baseline'` | yes | same as 4 |
| 6 | `routes.ts:11187` continue path | dropped `lattiLastAnchorTime` only (F-4) | yes | same handler → 500; **removed by P-10** |
| 7 | `routes.ts:21760` pace PUT | `tradingPace` (paper) | yes | handler catch → 500 |
| 8 | `routes.ts:21761` pace PUT | `tradingPace` (live) | yes | handler catch → 500; paper already written (partial, loud) |
| 9 | `active-engine-service.ts:1451` in-queue stop flag clear | `isEngineActive:false` | yes | own try/catch `:1450-1455`; `flagCleared=false` and the alert that follows states it (no change) |
| 10 | `active-engine-service.ts:1683` resume refused | `isEngineActive:false` | **no** — runs only after `:1655` read the row as active | `resumeActiveEngines`' own catch `:1781-1791` logs and swallows it (only a connection-class error before the start is rethrown) |
| 11 | `active-engine-service.ts:1751` flag-but-no-session | `isEngineActive:false` | **no** — same guard | same as 10 |
| 12 | `guardrail-policy.ts:411` kill-switch trip | `isEngineActive:false`, reason | yes | **today: aborts steps 3-6 (F-2)** → **P-4 catches it** |
| 13 | `trading-state-sync.ts:189` startup reset (paper) | `isEngineActive:false` | **no** — guard `:187` on the `:183` read | catch `:198-199` logs and does not rethrow; a paper throw also skips the live reset — NOT loud, and cannot meet a missing row (invoke 1 C-2) |
| 14 | `trading-state-sync.ts:194` startup reset (live) | same | **no** — guard `:192` on the `:184` read | same as 13 |
| 15 | `trading-state-sync.ts:319` `setEngineActive` | `isEngineActive` | yes | callers `active-engine-service.ts:1098-1106` (start) and `:1518-1536` (stop) are unawaited chains ending in a `.catch` logger, with `raiseEngineFlagWriteAlert` on the first rejection ⇒ alert + `console.error`, **no unhandled rejection** (invoke 1 C-2, settled) |
| 16 | `trading-state-sync.ts:439` `setAssetClassActive` | `activeAssetClasses` | yes | no caller today; kept (F-6) — a reconnected caller receives the throw |

Non-sites (excluded, named): comments `active-engine-service.ts:117`, `:126`, `guardrail-policy.ts:394`; declaration `storage.ts:849`; definition `storage.ts:4991`. **PASS condition of OBJ-1: every row carries a throw behaviour — met.**

### 3.2 Upserts — `upsertSystemContext(`, 2 call sites
`trading-state-sync.ts:226` (`setTradingMode`; callers `routes.ts:3937` mode switch, `active-engine-service.ts:1100` paper start, `:155` initialize create — removed by P-5, `:537` safe-state restore, `:555` cluster event) and `:493` (`emergencyStop`, called from `:547` on kill-switch activation). Both keep working through the `ON CONFLICT` form (P-3).

### 3.3 Inserters and deleters — exactly one inserter, zero deleters
- **Typed table uses** live only in `shared/schema.ts` and `server/storage.ts` (census, §5). Inside `storage.ts` the single `.insert(systemContext)` is the upsert's arm (`:4985`). **Zero `.delete(systemContext)`** anywhere; control: `storage.ts` has 23 `.delete(` lines.
- **Dynamic-table deleters:** `server/scripts/b75-retention-sweep.ts` and `server/scripts/context-bridge-log-ttl.ts` delete from tables they name in their own lists; neither names `system_context` (`git grep -i 'system_context\|systemContext'` over both at the ref: no lines).
- **Raw SQL writes** (repo-wide, non-markdown): only the fee-column migration pair `drizzle/migrations/2026-06-11b-b45-sysctx-fee-residue(.sql|-rollback.sql)` (UPDATE of fee columns), the root `PHASE_27.F.13.O_BACKUP.sql` (`:60-61`, commented out), and the original directive (text, §1). None deletes or inserts a mode row.
- **`scripts/`:** zero files mention `system_context` or `systemContext`; control: 37 files mention `closed_trades|paper_trades`. (The census tool cannot see `scripts/`; this is the hand grep its blind spot requires.)

### 3.4 Readers — 54 read calls in 16 files, by missing-row behaviour (unchanged by this batch)
60 matching lines; 6 are not read calls (`fx5-scanner.ts:794`, `:801` timeout text; `cost-environment-writer.ts:50` interface, `:235` binding; `scripts/w20c/throwing-db.ts:33`, `:38` comment and matcher).
- **Fail closed (absent ⇒ engine off / skip):** `active-dispatch.ts:177`; `ready_to_buy_service.ts:2976` (class admission refused); `index.ts:389-390` (classify-hook stays quiet); `routes.ts:4028`, `:5930-5931`, `:13486`; `routes/health.ts:33`; `active-engine-service.ts:852` (treats the engine as not meant to run and closes a leftover session row), `:1655`, `:1772`; `daily-loss-budget.ts:309` (no evaluation); `fx5-scanner.ts:648-649`, `:707-708`, `:792`; `trading-state-sync.ts:183-184`, `:372`, `:400`, `:569-570`, `:741-742` (fingerprint), and the liveness check over those reads (`:806`); `startup/trading-bootstrap.ts:52`.
- **Explicit refusal:** `active-execution-engine.ts:9290` (no open, reason *"no system context / user"*); `signal-orchestrator.ts:2333` (scan outcome `no_system_context`); `cost-environment-writer.ts:94-95` (`MODE_CONTEXT_MISSING`); `command-router.ts:155-156`, `:358-359`, `:442-443` (*"No trading engine is currently active"*); `trading-engine.ts:723` (settings reload skipped, warn); `active-engine-service.ts:134` (alert re-read names the missing row), `:1525` (stop verify warns).
- **Default substituted:** `routes.ts:3717`, `:3816` (`tradingMode || mode` — the request's own mode); `routes.ts:11180` (`baselineMode || 'per_simulation'`); `routes.ts:21720` (`tradingPace || 'baseline'`); `active-engine-service.ts:183` (`balanceLastConfirmed` null); `pre-execution-validator.ts:187` (fee override absent ⇒ the resolved `fee_model`, by design B-4.5); `trading-state-sync.ts:525` (no safe state to restore, warn); `:857` diagnostics.
- **Changed by this batch:** `trading-state-sync.ts:120-121` (`initialize`, P-5); `:434` (kept, F-6); `routes.ts:3932`, `:3946` (F-5, P-11).
After P-1 every missing-row arm above is reachable only if a row is deleted at runtime (nothing in code deletes, §3.3), and then the boot alert (P-5) names it. **No reader changes**: the fail-closed and refusal arms are already correct, and the default arms read columns whose absence-as-default is harmless; changing ~40 readers is not this batch.

### 3.5 Schedulers and timers that touch the table
Boot sequence (F-1); the reconciliation guard `setInterval` registered at import (`trading-state-sync.ts:738`, 30 s); the RTB refresh and the FX5 scanner per tick (readers above); the daily-loss evaluation off each close (`daily-loss-budget.ts:309`). All readers; the only timed writer is none — every write is request-, engine-event- or boot-driven. Two boot steps write (`:1683`/`:1751` and `:189`/`:194`), both guarded by a prior read, so no mutual-exclusion question arises.

---

## 4. System Impact Map and System Manual

- **SIM :196** names `system_context.isEngineActive` the per-mode SSOT; **:206** records the write-then-broadcast rule (*"if the write throws, nothing is broadcast"*); **:209** the per-class axis (`active_asset_classes`, missing key ⇒ off). **Silent** on whether the rows must exist or be unique. **Stale cites:** `:196` puts `setEngineActive` at `trading-state-sync.ts:251-293`/`:251-266`/`:274-279`; it is `:262-364` (invoke 2 C-5).
- **System Manual :44** (two-axis gating, both flags on `system_context`); **:3830-3841** kill-switch trip sequence (six steps, step 2 the flag write) — **after P-4 it must say step 2's failure is alerted and does not stop steps 3-6**; **:7690-7728** boot order table — **after P-5 a new step (the system-context rows check) sits before the paper-engine resume, and the *"only hard-crash invariant"* note becomes two**; **:7732-7746** the invariants module (the new function is not behind `SINGLE_TENANT`).
- **Asymmetry to record (invoke 2 C-5):** the System Manual says *"one row per mode"* for `guardrails_v2` (`:3717`) and `screener_filters` (`:12879`) and nothing of the kind for `system_context`.
- **Scope vs System Manual:** no contradiction; both silences are the governance gap the scope named (§4 there). All homed in P-13.

---

## 5. AUDIT AIDS RUN (KD-118)

Tree: clean (`git status --porcelain` shows only the untracked `.claude/launch.json`, never committed), **HEAD = `bfb0c2e6ee812ff8b4666cd1d620842bae1df699`** = `origin/migration/aws-supabase` after `git fetch` + pull.

| aid | exact command | printed header / result | hits followed |
|---|---|---|---|
| code search | `node scripts/crew-tooling/code-refs.mjs updateSystemContext --file server/storage.ts` | refused: *no top-level declaration of "updateSystemContext" found in server/storage.ts* (class method — stated blind spot) | census is the hand `git grep` at the ref, every site read (§3.1) |
| code search | `node scripts/crew-tooling/code-refs.mjs setAssetClassActive --file server/services/trading-state-sync.ts` | refused, same reason (class method) | hand `git grep` (F-6) |
| code search | `node scripts/crew-tooling/code-refs.mjs assertSingleTenantDB --file server/startup/invariants.ts` | 2 references in 2 files: definition `invariants.ts:5`, use `index.ts:963` | followed: F-1 |
| census | `node scripts/crew-tooling/census.mjs --table system_context` (Step 1, at `9ceed1257`) | `CENSUS systemContext / system_context at 9ceed1257 (working tree)` — 10 typed uses in `shared/schema.ts`, `server/storage.ts`; 21 raw-SQL text lines, none a write | re-confirmed at `bfb0c2e6e` by `git grep` (§3.3): same two files; raw writes only the fee migration pair. Object confirmed from its WRITE SITE (`storage.ts:4972-4998`), not the name |
| history | `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase` for `server/storage.ts`, `server/services/trading-state-sync.ts`, `server/startup/invariants.ts`, `server/index.ts`, `shared/schema.ts`, `server/services/active-engine-service.ts`, `server/services/guardrail-policy.ts`, `server/tests/unit/p19-b6-5a-per-class-active-gate.test.ts` | headers e.g. `HISTORY server/startup/invariants.ts at origin/migration/aws-supabase (bfb0c2e6ee81; no fetch performed): 4 commits, 2 attributed to 2 batches` (B55, B-DB-UNREACHABLE-POSTURE) | ledger leads: `#1166` (:11200) — this batch; `#1088` (:10558) — the precedent, read; `#937` (:6368) cites `invariants.ts` only as naming `trading_settings_legacy` in a list — not relevant; `#734`, `#965`, `#1154`, `#1275`, `#1204`, `#1267`, `#1148` match by basename on `storage.ts`/`index.ts`/`schema.ts` — not about this table, not relevant. `DELETED_COMPONENTS_LOG`: no row cites `invariants.ts` or the test file. New files (migration + rollback) have no history |

History aid's own *"not covered"* line, quoted: *"batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids (e.g. P19-B8.5l): the parent-document fallback matches only B<number> ids; ledger rows are matched by BASENAME, so a duplicated basename (index.ts, types.ts, friction.ts and others) cites every file of that name; former names are proven by one rename …; multi-hop renames are not tested"*. Code search's *unresolved surfaces*, quoted in part: *"raw SQL strings … string-keyed access … JavaScript (.mjs/.js/.cjs) anywhere … TypeScript outside both tsconfig includes … scripts/ is the largest"*. **The census does not state its `scripts/` exclusion; the hand grep in §3.3 covers it.**

**The eight blind-spot lines:**
1. **Two value lists agreeing (type vs database enum, or a literal list):** the `'paper' | 'live'` mode type vs the database `trading_mode` enum — the migration's seed inserts exactly `'paper'` and `'live'`, and the boot check compares against the same literal pair; compared by hand against the database map's column type `trading_mode` (enum values to be confirmed in §7 R-2).
2. **Literal copies of a list:** `invariants.ts:16-22` and `:28` hold the five operational tables twice (array + SQL literal); the batch adds no copy (the rows check names `system_context` once).
3. **Properties and fields:** `isEngineActive`, `activeAssetClasses`, `lattiLastAnchorTime` traced by hand (§3.1, F-4, F-6).
4. **Sibling producers of one label or panel:** the `trading_state_changed` broadcast has other producers (`setEngineActive` `:327`, `broadcastUserUpdate`); only the setter's `assetClassGate` variant is removed and it has no reader (F-6).
5. **What a site MEANS (empty vs failed read):** `getSystemContext` returns `undefined` both for "no row" and is the only signal; readers classified in §3.4. After OBJ-3 an update's zero-row result becomes a throw, distinct from a database error (P-3 names it).
6. **Error paths:** every writer's catch traced (§3.1); `withBootRetry` / `isDbConnectionClassError` traced for the new boot error (F-1).
7. **A library's own behaviour:** drizzle `buildUpdateSet` drops non-column keys (F-4, read in `node_modules`); drizzle `onConflictDoUpdate` needs a unique constraint or index on the target (P-3).
8. **Files outside the TypeScript programs (`scripts/`):** hand grep, zero (§3.3); `scripts/dt-deploy.sh` read for the migrate step (§6 P-1).

---

## 6. Implementation plan — each item points at its finding

**P-1 — Migration `drizzle/migrations/2026-12-<dd>-b-system-context-row-invariant.sql` + rollback; MANIFEST entry (forward file only).** (OBJ-2; scope §2 Tier 1 row 3; §1 provenance; invoke 2 C-2)
- Lineage: `drizzle/migrations/`, the applied lineage (`B-SYMBOL-CLASS-IDENTITY` `2026-12-02-…open-positions-key.sql` is the model). Written against the catalog, not `schema.ts` (F-7 shows they differ).
- One transaction: `BEGIN; SET LOCAL lock_timeout = '5s'; LOCK TABLE system_context IN SHARE ROW EXCLUSIVE MODE;` — the lock blocks a concurrent `upsertSystemContext` insert between the check and the constraint.
- Guard `DO $guard$`: **refuse** if any `trading_mode` has more than one row (message names the mode and count; never chooses one); **refuse** if a non-primary unique index already exists on the table (the database is not the one this was written against).
- Seed: `INSERT INTO system_context (trading_mode) SELECT m FROM (VALUES ('paper'::trading_mode), ('live'::trading_mode)) v(m) WHERE NOT EXISTS (…)` — column defaults, so `is_engine_active` false.
- `ALTER TABLE system_context ADD CONSTRAINT system_context_trading_mode_key UNIQUE (trading_mode); DROP INDEX system_context_trading_mode_idx;` (the constraint's own index replaces it). **Constraint, not a bare unique index** — the sibling precedent used a constraint and `ON CONFLICT` takes either.
- `DO $check$`: exactly two rows, one per mode, and the constraint present — or raise.
- Rollback: drop the constraint, recreate the plain index; **seeded rows are left** (removing a mode row is never safe) — stated in the rollback header. Rollback file committed (MEMORY §7.1 correction 2026-09-21), not in MANIFEST.
- Deploy behaviour: `dt-deploy` runs under `set -euo pipefail` (`scripts/dt-deploy.sh:61`) and calls `npm run db:migrate` at `:531` before the restart, so a refusing migration stops the deploy with the old process still serving (INFERRED-FROM-CODE; §7 R-4 confirms the restart is after). Each migration file carries its own `BEGIN/COMMIT` (`scripts/db-migrate.ts:29-30`).

**P-2 — `shared/schema.ts`.** (OBJ-2; F-7; C-5 nit)
Replace `tradingModeIdx: index(...)` with `tradingModeKey: unique("system_context_trading_mode_key").on(table.tradingMode)`; remove the `isEngineActiveIdx` declaration (absent from the database); keep `lastModeChangeIdx` (present).

**P-3 — `storage.updateSystemContext` throws on zero rows; `upsertSystemContext` becomes one `ON CONFLICT` statement.** (OBJ-3, OBJ-4; Tier 1 rows 1-2; F-3)
- `updateSystemContext`: after `.returning()`, `if (!updated) throw new Error('[SystemContextRowMissing] no system_context row for mode=<mode>; refused to write <field names>')` — distinct tag, plain `Error`, so it is never classified as a database outage. Return type stays `Promise<SystemContext>`, now true.
- `upsertSystemContext`: `db.insert(systemContext).values(data).onConflictDoUpdate({ target: systemContext.tradingMode, set: { ...data, updatedAt: new Date() } }).returning()`; the separate pre-read removed. (Q-1: or retire it — I recommend keeping, F-3.)

**P-4 — `tripKillSwitch` step 2 cannot abort the engine stop.** (F-2)
Wrap `guardrail-policy.ts:411-414` in try/catch: on a throw, raise a critical system alert (dedupe key `kill-switch-flag-write-failed:<mode>`, body names the mode and that the kill switch is persisted tripped and the engine stop is proceeding) and continue to steps 3-6. System Manual kill-switch sequence updated (P-13).

**P-5 — Boot: a NEW system-context invariant above the resume (duplicates refuse, missing alerts); `initialize` adopts nothing.** (OBJ-5; F-1; Langston's settling ruling §0.2)
- `server/startup/invariants.ts`: new exported `assertSystemContextRows()` — its own function, **not** inside `assertSingleTenantDB` and **not** behind `SINGLE_TENANT`. One read: `SELECT trading_mode, count(*) FROM system_context GROUP BY 1`, plus the catalog check that a unique constraint or index covers `trading_mode` alone. **Any mode with count > 1, or no such key ⇒** write a critical file-queue alert (`addAlert`, as `db-boot-wait`'s `raise` does; dedupe `system-context-duplicate-rows`) naming each mode and count, then throw `new Error('[SystemContextRowViolation] …')`. **A mode with count 0 ⇒** critical alert (dedupe `system-context-row-missing:<mode>`), log, **return without throwing** (per-mode refusal already holds, §3.4). A database read failure propagates as-is so `withBootRetry` classifies it (connection-class ⇒ wait and retry; anything else ⇒ rethrown).
- **Q-2 for Langston:** the missing-key arm. With duplicates refused only by count, a database without the key could grow a duplicate after boot. I made a missing key fail closed with duplicates (it is the uniqueness guarantee, and after P-1 it can only be absent if someone dropped it). If you read *"uniqueness fails closed"* as the row count only, the key arm becomes an alert.
- `server/index.ts`: a new block `withBootRetry('system-context rows check', () => assertSystemContextRows(), bootWaitDeps)` with the same `process.exit(1)` catch as the single-tenant site (`:966-969`) — **the pattern reused, not the function** — placed **immediately after the B72 warm-up block (`:309-316`)**: above the paper-engine resume (`:627`), above `tradingStateSync.initialize` (`:707`) and above the VTS start (`:440`). `bootWaitDeps` exists from `:65`. The single-tenant call stays where it is.
- `trading-state-sync.ts` `initialize` (`:116-168`): if either row is missing ⇒ in-memory mode paper, the same `system-context-row-missing:<mode>` alert (deduped with the boot one), **no `setTradingMode` write, no adoption of the other row's mode**. Delete the `else if (liveContext && !paperContext)` arm (`:136-139`) and the create branch (`:153-157`); remove the never-read `activeMode` variable (`:125`, `:133`, `:137`) since the block is rewritten (Langston said note, not chase — removing it is incidental to the rewrite). The both-present path is unchanged. **Where the alert sits relative to the swallow (Langston C-3):** `initialize`'s whole body is inside a `try` whose catch (`:163-167`) defaults to paper and only logs. The missing-row branch raises its alert as the first statement after the two reads, with nothing after it that can throw before the return, so a missing row cannot reach that catch unalerted; a throw from the reads themselves is a database error and is the boot outage path, not this check. The boot invariant (above) is outside every one of those `try`s. The stale-flag reset's catch (`:198-200`) cannot meet a missing row (§3.1 rows 13-14).

**P-6 — OBJ-7: KEEP `setAssetClassActive`, `countStrategyGateRows` and the async `isAssetClassActive`.** (F-6; Langston C-2)
No code change beyond OBJ-3 reaching it. Its existing test (`p19-b6-5a-per-class-active-gate.test.ts:88-110`) gains one case: a missing row ⇒ `setAssetClassActive` rejects with the `SystemContextRowMissing` error and broadcasts nothing. The reconnection proposal (operator route + gate-12) goes on `#1166` amendment 1 for Kyle's list. No `DELETED_COMPONENTS_LOG` row.

**P-7 — Retire `raiseEngineFlagWriteAlert`'s KNOWN LIMIT comment** (`active-engine-service.ts:126-127`). (OBJ-6)

**P-8 — Tests.** (OBJ-2..OBJ-7 PROOF lines)
- `updateSystemContext`: zero rows ⇒ rejects naming mode and fields; one row ⇒ returns the row. **Mutation check:** revert the throw ⇒ the zero-row test fails.
- `upsertSystemContext`: issues one insert with `onConflictDoUpdate` on `tradingMode`; no select. Source check that the pre-read is gone.
- Rows invariant: `{paper:1, live:1}` + key ⇒ passes; `{paper:1}` ⇒ missing-row alert, **no throw**; `{paper:2, live:1}` ⇒ duplicate alert + throw tagged `SystemContextRowViolation`; key absent ⇒ alert + throw (Q-2); `SINGLE_TENANT=false` ⇒ still runs; `isDbConnectionClassError` is false for the thrown error. **Mutation checks:** turn the missing arm into a throw ⇒ the `{paper:1}` test fails; wrap the function in a `SINGLE_TENANT` guard ⇒ that test fails.
- Boot order: a source-order test that the `assertSystemContextRows` call precedes `resumeActiveEngines` and `tradingStateSync.initialize` in `server/index.ts` (the form `B-DB-UNREACHABLE-POSTURE` used for boot-retry placement). **Mutation check:** move it below the resume ⇒ fails.
- `initialize`: paper missing ⇒ alert, mode paper, no `upsertSystemContext` call, no live adoption; both present ⇒ unchanged.
- `tripKillSwitch`: flag write rejects ⇒ critical alert raised **and** `stopActiveEngine` still called. **Mutation check:** remove the try/catch ⇒ fails.
- Migration: against CI Postgres — duplicate mode ⇒ refuses; missing mode ⇒ seeded with `is_engine_active=false`; second insert for a mode ⇒ unique violation; rollback restores the plain index. (CI builds the schema from the manifest, so the migration runs there.)
- Existing tests that mock `updateSystemContext` resolving `undefined` for a missing row (`b-engine-heartbeat-dead-paths.test.ts`, `b-engine-stop-duration-column.test.ts`, `p19-b8-2-resume-refusal.test.ts`, `b-xstock-paper-reset-routes.test.ts`, `p19-b6-5b-crypto-isolation.test.ts`, `b-sizing-inc1-guardrails-db.test.ts`) are re-read at Step 3 and updated where they assert the old silent behaviour.

**P-9 — tsc baseline.** F-4 and F-5 remove `routes.ts` `TS2353` ×2 and `TS2345` ×2 from the baseline set; the gate fails only on a rise, so the counts drop and the baseline is re-frozen only if the gate requires it (checked at Step 3 with `node scripts/check-tsc-baseline.mjs`).

**P-10 — Remove the dead `lattiLastAnchorTime` key** (F-4): drop it from `routes.ts:11131`; delete the `:11187` call and correct the two log lines that claim a baseline reset. `baselineMode` handling is unchanged.

**P-11 — Diagnostic reads pass the mode** (F-5): `routes.ts:3932`, `:3946` `getSystemContext(userId)` → `getSystemContext(mode)`.

**P-12 — `#1166` amendment, in THIS Step-2 commit** (invoke 2 C-4): records the shape taken (zero-row throw + database key + boot check) and the two refused (boot create-if-missing papers over the breach; an upsert from a partial write mints every other column from defaults, CLAUDE.md §11), and lists F-4's LATTI-columns question as a proposal for Kyle's list (no new row).

**P-13 — Documents at Step 10** (OBJ-6; §4): **SIM :196 — EDIT the stale sentence in place, not beside it** (Langston C-4: it still narrates `setEngineActive` deferring the write via `setTimeout(…,0)` at `:251-293`; at the ref the write is awaited first, `:310-322`, and those lines are other code), then add the rows invariant at the SSOT line; SIM :206 (the zero-row throw now reaches the write-then-broadcast rule); SIM :209 (the setter is the only in-program writer and has no caller — R-3 records what the flags hold and when last written); System Manual :44 area (rows invariant), :3830-3841 (step 2 alerted, does not abort), :7690-7746 (boot table position; invariants module behaviour incl. `SINGLE_TENANT`); `#1166` closes on a cited closure; database map regenerates on its weekly run.

**UNAUDITED items:** none — every plan item above back-references a finding or a scope objective with its audit row.

---

## 7. Database and staging reads — numbered, to run after PM's release-done post (and PM clearance)

**R-1** `dt-sql`: `select trading_mode, count(*), bool_or(is_engine_active), min(created_at), max(updated_at) from system_context group by 1 order by 1;` — expect paper 1, live 1. A duplicate makes P-1 refuse on staging, so it must be known before Step 6. **Positive control:** the same query shape on `portfolio_state` grouped by `mode` (unique by its own index) returns one row per mode.
**R-2** `dt-sql`: `select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.system_context'::regclass;` and `select indexrelid::regclass, indisunique from pg_index where indrelid='public.system_context'::regclass;` plus `select enum_range(null::trading_mode);` — re-confirms the 2026-11-24 snapshot (§0 row 8) and the enum values (blind-spot line 1).
**R-3** `dt-sql`: `select trading_mode, active_asset_classes, updated_at from system_context order by 1;` — F-6's record of what the per-class flags hold and when the row was last written (set out of band, since the setter has no caller). Its result goes into SIM :209.
**R-4** staging log read: `grep -c` over the retained `out.log` files for `Initialized (mode=paper)` vs `Initial setup`, `Failed to verify engine inactive state`, and `LIVENESS_SPLIT` — whether the create-paper arm or a missing-row symptom ever showed at runtime (source 2). Plus a read of the deployed `/usr/local/bin/dt-deploy` around its `db:migrate` line, to confirm the installed script matches `scripts/dt-deploy.sh:530-532` (it does not install itself, `#1004`).
The offline parts of this document go to Langston without R-1..R-4 (PM item 2).

**R-5** staging read: the live value of `SINGLE_TENANT` in the app's environment (Langston C-3 asked for it). The new invariant does not depend on it; the read records whether `assertSingleTenantDB` is currently checking anything at all, for row 172.

**Observation window:** none. Step 7 is a one-off catalog read plus the post-deploy `continue` restart exercising the start path; **no `DEPLOY_WINDOWS.jsonl` row.**

---

## 8. Verification plan
- **Step 7:** catalog read (constraint present, plain index gone, exactly two rows); boot log shows the system-context rows check passing **before** the resume line; after the post-deploy `continue` restart, the paper start writes the flag (R-1 re-read shows `is_engine_active` true for paper). The throw paths (zero-row update, duplicate refusal at boot, kill-switch catch) and the missing-row alert are proven by unit tests, not on staging — deleting or duplicating a live row is not acceptable.
- **Must land before live mode** (plan row 2a0j).
- **Deploy order:** the migration runs before the new code boots (dt-deploy order), so the new boot check never meets an unmigrated database on a normal deploy.

---

## 9. Reviewer record
`REVIEWER r1 (Step 1): claim-only · see scope §7.`
`REVIEWER r2 (Step 2): claim-only · A boot order + exit path; B kill-switch step 2 aborts the stop after OBJ-3; C lattiLastAnchorTime dropped by drizzle; D one inserter, zero deleters, 16 writers · hits: (A) VTS also starts before the check (:440) — already in P-5's placement; (B) toggleKillSwitch's paper-then-live loop leaves live untripped, and whether opens independently honour the trip — both re-derived at the ref (safety-guardrails :282-288; active-execution-engine :9298), and re-deriving found the stronger fact that daily-loss never retries (:313); (C) the :11131 site also writes baselineMode — already stated in F-4, the hit was against my one-line claim wording; (D) dynamic-table deletes in server/scripts/b75-retention-sweep.ts and context-bridge-log-ttl.ts — re-derived: neither file mentions system_context or systemContext (git grep at the ref, empty), and root PHASE_27.F.13.O SQL files are not run by code · re-derived y · F-2 rewritten`
`REVIEWER r3 (Step 2): object round — the document plus the code at bfb0c2e6e, sections F-1, F-2, §3.1, §3.3, P-5 · hits: §3.1 rows 1/4/10/13/14 catch sites and guards mis-cited; F-2 :408→:407; F-1 watchdog line; reconciliation interval registered at import reads before any boot check; RTB refresh :511 and FX5 :549 start before the resume; the step-2 hazard predates OBJ-3; stopActiveEngine refusal ignored; live has no stop · every hit re-derived at the ref (active-engine-service :1781-1791, routes :11241-11247 and :3580-3590, trading-state-sync :185-200 and :806-835) and folded · re-derived y`

---

## 10. Plain-language summary
**What the audit turned up.** The record that says whether each trading engine is on can, on a fresh database, be missing — and today a write to a missing record just disappears. The original 2025 design said "exactly two records, one per mode" and even assumed the database would enforce it; it never did. Two things the scope did not know: the existing start-up safety check runs only *after* the paper engine has already restarted, so a refusal there would come too late (Langston agreed and ruled a separate, earlier check); and once a missing record makes writes fail loudly, the kill switch would stop before it stops the engine — so the kill switch needs to keep going even if that one write fails. Smaller finds: two writes that silently drop their only field, two diagnostic reads that look up the wrong thing, and a database index the code claims exists but does not. The per-class on/off switch's setter, which nothing calls today, is kept: it is correct and is the only way the system itself can move that switch.

**The plan.** A database change that adds the missing record if needed and makes a second record for a mode impossible (refusing, never guessing, if duplicates already exist); writes that find no record now fail loudly; a new start-up check, run before any engine restarts, refuses to start if a mode has two records and raises an alarm if one is missing; the kill switch always reaches its engine stop; and the small dead pieces are removed. Database reads that confirm the staging state are listed to run after Sunday's release.
