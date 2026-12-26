# B-SYSTEM-CONTEXT-ROW-INVARIANT — STEP 1 SCOPE

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **2a0j** (batch cell already leads with `B-SYSTEM-CONTEXT-ROW-INVARIANT`) · issue **`#1166`** · Owner: CC-B (NEW Claude) · Reviewer: Langston · Board card `PVTI_lAHODmulEM4BfQP4zg_CJ9Y` (Scope)
Authority: PM 2026-12-26 (`1586484107939024917`; slot record `20261226T203130Z CC-B`, position B; basis Kyle's direction of Dec 23 about 19:02Z): Step 1 scope only, offline — no code, no deploy, no staging read, no database read; anything that needs the database is written as a Step 2 read. Say whether "after row 2a0i" is a real dependency; stop if it is. Pushes finished by 08:00Z Dec 27 or held until PM's release-done post.
Status: **r0.1 — drafted.**
Read at: `origin/migration/aws-supabase` @ `cf03dc536`. Every `path:line` below is at that ref.
Method: the edge-finding method does **not** apply (KD-184 "When it applies"): this batch sets no threshold, gate, score or calibration value; it makes a stored record of engine state exist and makes a lost write loud.
Change-class reasoning: `architecture`, deliberately the strictest. The batch adds a database invariant (uniqueness and existence) to `system_context`, the table holding the per-mode engine on/off flag that the System Manual names the single source of truth for whether active trading runs, and it changes the failure behaviour of the storage write that 18 call sites use. The System Impact Map and the System Manual are both silent on whether the rows must exist (§4), so both need a content update.

---

## 0. What this batch is for

`system_context` holds one record per trading mode (paper, live). Its `is_engine_active` column is the per-mode master switch for active trading (System Manual :44; SIM :196-206). Engine starts and stops (the service, `active-engine-service.ts:1098`, `:1518`; the start, stop and admin-stop routes, `routes.ts:3594`, `:3732`, `:3834`) and the kill-switch trip (`guardrail-policy.ts:411`) write that flag through `storage.updateSystemContext(mode, …)` (`server/storage.ts:4988-4995`), which is a bare `UPDATE … WHERE trading_mode = mode RETURNING`. (Not every writer can meet a missing row: the startup reset writes only when it has just read the row as active, `trading-state-sync.ts:187`, `:192`; `emergencyStop` goes through the upsert and so inserts, `:493`. OBJ-1 classifies every site.) If the record for that mode does not exist, the update matches nothing, returns `undefined`, and **throws nothing** — so the caller reports success, no alert fires (`raiseEngineFlagWriteAlert` only runs on a rejection, `active-engine-service.ts:1099`, `:1519`; its own header names this limit, `:126-127`), and every reader then coerces the missing record to "off" (`trading-state-sync.ts:373`, `:745-746`, `:806`). The two places that could notice only log: the stop path's re-read prints a warning (`active-engine-service.ts:1522-1531`), and the 30-second liveness check counts a split and prints a warning (`trading-state-sync.ts:837-843`) whose counter has no reader outside tests (`getLivenessSplitStats`, `:847`).

Today both records exist on staging (#1166, read 2026-10-07), so the hole is closed by history, not by construction. A fresh database (a rebuild, a new environment, the live process split) would lose the first start: `setEngineActive` runs before `setTradingMode` on the paper start (`active-engine-service.ts:1098-1100`), and `setTradingMode` is what first creates a row (`upsertSystemContext`, `trading-state-sync.ts:226`) — so on a fresh database the paper engine would run while its row is created afterwards with the flag at its default, false (INFERRED-FROM-CODE; the start route's own write at `routes.ts:3594` races it, so the end state depends on order).

**The finished outcome:** both mode records always exist and there can never be two for one mode, enforced by the database; a write that finds no record fails loudly through each caller's existing error path instead of vanishing; and the documents say so.

## 1. Dependency on row 2a0i — queue order only, not a real dependency

Row 2a0i (`B-WS-STATUS-PAYLOAD-COMPLETE`, #1164) changes **what the dashboard is sent**: every engine-status broadcast carries both engines' flags, or the client merges partial updates. This batch changes **whether the record exists and whether a lost write is loud**. Neither needs the other to land first:
- The only shared file is `server/services/trading-state-sync.ts` — 2a0i edits the broadcast payloads (`setEngineActive`'s `contextBridge.broadcast`, `:326-341`; `broadcastUserUpdate`, `:566-`), this batch touches the storage write and the boot path. A sequencing concern is a merge concern, handled by pulling before push.
- If anything, this batch landing first helps 2a0i: a both-flags payload reads both records, and after this batch both always exist.
⇒ **"after row 2a0i" is queue order. Continuing.**

## 2. Provenance (§1.b)

Corpora searched: `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, the SIM and System Manual (by `system_context`, `updateSystemContext`, `upsertSystemContext`, `isEngineActive`), `git log -S` on the storage methods, the 2025-10/11 Phase 27.F.13.O design documents at the repo root, and the migrations folders (`drizzle/migrations/`, `migrations/`).

### Tier 1 — behaviour this batch changes

| component | original intent (quoted, with ref) | today | disposition |
|---|---|---|---|
| `storage.updateSystemContext` (`storage.ts:4988`) | Introduced per-user in `1844d0d53` (2025-10-19, Replit): *"Implement system context storage for trading modes, add API endpoint for setting trading modes, and enhance synchronization logic for trading states."* Re-keyed to mode in `37fe6a39e` (2025-10-23): *"Refactor system context storage and schema to support a single engine instance per trading mode (live/paper) instead of per-user instances"*; its design note says *"`updateSystemContext`: Updates by `mode` parameter"* (`PHASE_27.F.13.O_BACKEND_REFACTOR.md:57`). No intent recorded for the zero-row case. | Bare UPDATE; zero rows ⇒ `undefined`, no throw. Typed `Promise<SystemContext>` (`storage.ts:848`), so the type promises a row the code does not guarantee. | **(2) relevant, needs updating** — keep it as an update (it must not invent a row from a partial write, §3 OBJ-3), make zero rows an error. |
| `storage.upsertSystemContext` (`storage.ts:4969`) | Same two commits. Design note: *"`upsertSystemContext`: Uses `tradingMode` as unique key"* (`PHASE_27.F.13.O_BACKEND_REFACTOR.md:56`). | Read-then-insert with no database uniqueness behind it, so two concurrent first writes can create two rows for one mode; `getSystemContext` then returns whichever comes first (`storage.ts:4961-4967`). Two callers: `setTradingMode` (`trading-state-sync.ts:226`), `emergencyStop` (`:493`). | **(2) relevant, needs updating** — a real `ON CONFLICT (trading_mode)` upsert once the key exists. |
| **`system_context` uniqueness on `trading_mode`** | `PHASE_27.F.13.O_BACKEND_REFACTOR.md:32`: *"Documented that exactly 2 rows should exist (1 per mode)"*; `:30`: *"Removed `.unique()` constraint from `userId` (now audit-only)"*. `PHASE_27.F.13.O_AUDIT.md:68`: *"Target State: 2 rows total"*. The single-tenant migration `migrations/2025-11-06_single_tenant.sql:21` drops `system_context_user_id_key`, and under *"Mode-only constraints / indexes"* (`:31-33`) adds `CREATE UNIQUE INDEX … idx_portfolio_state_mode ON portfolio_state(mode)` for the sibling table — **and nothing for `system_context`.** | Only a plain index `system_context_trading_mode_idx` (`shared/schema.ts:4782`; `drizzle/migrations/2026-04-22-initial-schema.sql:17076`); primary key is `id` (`:12331`). The intended "exactly 2 rows" was documented, never enforced. | **(3) intended but disconnected — RECONNECT**: the uniqueness the design assumed, plus the existence the design assumed. |
| `tradingStateSync.initialize` (`trading-state-sync.ts:116-168`) | Comment, Phase 27.F.14.D: *"Check both paper and live contexts to recover actual mode"*; the no-row branch: *"Initialize with default paper mode if no contexts exist"* (`:153-156`). | Creates the paper row only when **neither** exists; a missing live row alone is never created, and the whole method swallows errors to "default to paper" (`:163-166`). | **(2) relevant, needs updating** — after this batch a missing row is an invariant breach to report, not a state to paper over. |

### Tier 2 — read or called, behaviour unchanged by intent
- `setEngineActive` (`trading-state-sync.ts:262-364`) — P19-B4b D5 made it write-first-then-broadcast (`:312-322`; SIM :206): *"If the write throws, nothing is broadcast."* After OBJ-3 a missing row becomes a throw, so this existing rule finally covers it. **(1) still correct.**
- `raiseEngineFlagWriteAlert` (`active-engine-service.ts:128-`) — B-ENGINE-HEARTBEAT-DEAD-PATHS; re-reads the flag after a failed write and its no-row branch already says *"no system_context row was found on re-read"* (`:136`). After OBJ-3 the paper start/stop miss reaches it. Its KNOWN LIMIT comment (`:126-127`) is retired by this batch. **(1).**
- The kill-switch trip (`guardrail-policy.ts:405-414`) — **precedent inside the codebase**: `#1088` made the sibling guardrails write `setKillSwitchState` *"throws when the mode has no row — a kill switch with no configured guardrails row is a real error"* (`:405-407`). The same function then writes the engine flag with the silent update (`:411`). **(1); its engine-flag write inherits OBJ-3.**
- Readers that coerce a missing row to "off": `isEngineActive` (`trading-state-sync.ts:373`), the reconciliation guard (`:745-746`), `broadcastUserUpdate` (`:572-575`). **(1)** once existence is guaranteed; the census (OBJ-1) records each.
- `setAssetClassActive` (`trading-state-sync.ts:415-457`) — same silent write for the per-class flag; **no production caller at this ref** (`git grep setAssetClassActive` over the ref finds only its declaration plus documents and tests). Inherits OBJ-3; whether it should stay is not this batch's question.

`bridge/canonical/`: NOT consulted at Step 1, stated as a gap. These components predate the 2026-01/02 governance change, so §1.b(c) applies; the intent recorded above comes from the Phase 27.F.13.O design documents at the repo root (2025-10/11). Step 2 searches `bridge/canonical/` for `system_context`, the engine flag and the one-row-per-mode assumption, and records the result either way.

## 3. Objectives

**OBJ-1 — Census of every writer and every missing-row reader (Step 2).** Enumerate, repo-wide at the ref, tests excluded: every `updateSystemContext` site (18 at `cf03dc536`: `routes.ts` ×7, `active-engine-service.ts` ×3, `trading-state-sync.ts` ×4, `guardrail-policy.ts` ×1, plus the per-pace pair `routes.ts:21747-21748`), both `upsertSystemContext` sites, any raw SQL touching `system_context`, scripts included; and every reader's behaviour on a missing row. For each writer: whether it can meet a missing row at all (some cannot: the startup reset writes only after reading the row as active; the boot-resume writes sit under `isPaperActive`, `active-engine-service.ts:1656-1660`; `:1451` is on a session-write failure path), and what its caller does today on a throw (awaited and surfaced, fire-and-forget, caught and logged, inside a request handler that returns 500).
PROOF: the census table in the pre-audit, each row with `path:line` at the Step-2 ref; PASS = every site has a recorded throw behaviour; FAIL = any site unclassified.

**OBJ-2 — The database guarantees exactly one record per mode.** A migration that (a) **refuses** if any mode already has more than one row (it never chooses or deletes one), (b) inserts a row for any missing mode with the column defaults (`is_engine_active` false — the safe value), and (c) adds a unique constraint on `trading_mode`. A rollback file ships with it (MEMORY §7.1 correction 2026-09-21). Whether existence is additionally asserted at boot is OBJ-5.
PROOF: migration test against a scratch schema showing the refusal on a duplicate, the insert on a missing mode, and a second insert for the same mode rejected by the constraint; on staging at Step 7, the catalog shows the constraint and exactly two rows.

**OBJ-3 — A write that finds no record fails loudly.** `updateSystemContext` throws when it matches zero rows, naming the mode and the fields it tried to write. Not an upsert: creating a row from a partial update would mint every other column from defaults behind the caller's back — the silent-default shape CLAUDE.md §11 forbids. Every caller's existing error path then fires; the census (OBJ-1) decides whether any caller needs its handling changed so the throw is seen (a fire-and-forget caller with no `.catch` would turn a silent miss into an unhandled rejection, which is louder but not yet reported).
PROOF: unit test — zero matched rows ⇒ rejects with the mode named; one row ⇒ unchanged behaviour; mutation check that reverting the throw fails the test.

**OBJ-4 — The upsert uses the key.** `upsertSystemContext` becomes a single `INSERT … ON CONFLICT (trading_mode) DO UPDATE`, removing the read-then-write race.
PROOF: unit test of both branches; a source check that the separate pre-read is gone.

**OBJ-5 — Boot reports a missing record instead of papering over it.** `initialize` checks both rows; a missing one raises a critical alert naming the mode (and does not silently create one or default the mode). Whether boot also refuses to start active trading for that mode is a Step-2 design choice for Langston (refusing is stronger; after OBJ-2 the state should be unreachable, so the cost is low).
PROOF: unit test with one row absent ⇒ alert raised with the mode; both present ⇒ no alert.

**OBJ-6 — Documents.** System Impact Map and System Manual record the invariant (both are silent today, §4); the `raiseEngineFlagWriteAlert` KNOWN LIMIT comment is retired; `#1166` closes on a cited closure.
PROOF: the Step-10 tier ledger.

## 4. Governance gaps found while scoping (§9 rule 1)
- **SIM and System Manual silence:** both call the per-mode flag the single source of truth (SIM :196, :206; System Manual :44) and neither says the record must exist or be unique. This is the governance gap that let the design note's "exactly 2 rows" fall out of the schema. Homed in OBJ-6.
- **The type promises a row the code does not guarantee** (`storage.ts:848`). Folded into OBJ-3.

## 5. Step-2 reads that need the database (written now, run only on PM's clearance)
1. `dt-sql`: row count per `trading_mode` in `system_context` (expect paper 1, live 1); any duplicate makes OBJ-2's migration refuse on staging, so it must be known before Step 6.
2. `dt-sql`: the catalog's indexes and constraints on `system_context` (confirms the plain index and no unique one on the live database, not only in the files).
3. Database map page for `system_context` (`docs/database-map/tables/`) — the constraints it read from the live catalog, and the writers and readers it lists, as a lead for OBJ-1. (Offline, but it is a database-derived source, so it is listed here.)

## 6. Verification plan (outline; full form at Step 2)
- Step 7: migration applied (catalog read: constraint present, two rows); a paper engine start and stop after deploy still write the flag (the post-deploy `continue` restart exercises the start path); the throw path is proven by unit test, not on staging — deleting a live row to test it is not acceptable.
- No observation window: Step 7 is a one-off read, so no `DEPLOY_WINDOWS.jsonl` row is needed unless Step 2 finds otherwise.
- Must land before live mode: the live record is the one a fresh live start writes first (plan row 2a0j).

## 7. Reviewer record
`REVIEWER r1: claim-only · "name the objects that settle (A) no uniqueness on trading_mode and (B) a missing row makes the flag write silent; what other states are consistent?" · leads: startup reset and boot resume cannot meet a missing row; stop re-read and liveness split only log; setTradingMode inserts the paper row after the start write; emergencyStop inserts; live database may differ from the repo · re-derived y (each line re-read at `cf03dc536`; folded into §0, §2, OBJ-1, §5).`

## 8. Out of scope
- The dashboard payload (row 2a0i, #1164).
- `global.tradingEngines` removal (#297).
- Whether `setAssetClassActive` should keep existing with no caller (noted in §2; not dispositioned here).
- Every other column's semantics on `system_context` (fees, pace, LHTS).
