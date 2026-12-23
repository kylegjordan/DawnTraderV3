# P19-B6.10 (row 185) — Step 4 change list: retire the legacy guardrails code; migration D pair for review

**Owner:** CC-A (OLD Claude) · **Reviewer:** Langston · **READY AT:** `origin/migration/aws-supabase` `faa184eedb42e6d90582c693a21e57d431cb8f77` (Step 3 code + evidence); earlier Step 3 commits `3bc4949f5` (C-4 census), `3c5d9789b` (provenance label), `9f8a0ebb5` (C-2 note).

## Dispatch header

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (`Claude Comms and Packages/Scope Files/P19_B6_10_SCOPE.md:3`) |
| ii | **DOC SET (architecture)** | SCOPE — **present** (`Scope Files/P19_B6_10_SCOPE.md`) · PRE_AUDIT — **present** (`Scope Files/P19_B6_10_PRE_AUDIT.md`) · COMPLETION_REPORT — **absent, Step 11** · BATCH_CATALOG — **absent, Step 10** · PHASE_HISTORY — **absent, Step 10** · SYSTEM_MANUAL — **absent, Step 10** (Chapter 4 per-mode authority: legacy table gone) · SYSTEM_IMPACT_MAP — **absent, Step 10** (B6.8 guardrails surface, `:94`) · PHASE_19_PLAN — **absent, Step 10** (`P19-*`, required by `REQUIRED_IF`) · SPRINT_TO_LIVE_PLAN row 185 — **present** (flipped to Step 2 at `4c2d1044d`; Step 3/4 flip at Step 10) · DELETED_COMPONENTS_LOG — **present, updated in `faa184eed`** · CHANGES_AND_FIXES, RUNNING_ISSUES (#436, #633), POST_AUDIT_ROADMAP, ADJUSTMENT_FRAMEWORK — judged at Step 10 · MEMORY files — Step 10 |
| iii | **STEP 2** | `Claude Comms and Packages/Scope Files/P19_B6_10_PRE_AUDIT.md`, PROCEED with C-1..C-5 (Discord `1585093897737216073`) |

**The one gate this dispatch asks:** clear (or send back) the code diff in `faa184eed` + `3c5d9789b`, and the D pair as drafted. Placing D in `MANIFEST.txt` is **not** asked here; it waits for PM's slot against row 99 fence-a (C-2), after this review.

## 1. Code removal (plan consequence of the C-4 census, pre-audit "Plan consequence")

Every removed piece was dead or type-only at `870f39491`: `upsertGuardrails` threw on every call, so the legacy PUT always ended in its 400 branch. INFRA's exact-path nginx count found 0 PUTs; no client sends a PUT to `/api/guardrails`.

**DELETED — `server/routes.ts` (was `:1365-1506`)**, the Phase 27.F.17b handler, now a 4-line pointer:
```ts
// BEFORE (head of 142 archived lines)
  // Phase 27.F.17b: Guardrails Save Fix + Cooldown Sync Hardening
  apiRouter.put('/guardrails', authenticateToken, requireEditor, async (req: AuthenticatedRequest, res) => {
    ...
        guardrailsData = await storage.upsertGuardrails(sanitizedPayload);   // throws
    ...
          code: 'GUARDRAILS_SAVE_ERROR',
// AFTER
  // P19-B6.10 (rule 18; DELETED_COMPONENTS_LOG 2026-12-23): the legacy PUT /api/guardrails
  // handler is DELETED. It called the throw-only upsertGuardrails, so every request ended in
  // its 400 GUARDRAILS_SAVE_ERROR branch. Settings are saved through PUT /api/guardrails-v2.
  // The compatibility GET /api/guardrails above stays (held-open caller question, A1).
```
and `insertGuardrailsSchema, ` dropped from the `@shared/schema` import at `:26` (its only use in the file).

**DELETED — `server/storage.ts`:** the `guardrails` table import (`:12`), `type Guardrails` / `type InsertGuardrails` (`:58-59`), the `IStorage.upsertGuardrails` declaration (`:390-398`) and the `DatabaseStorage.upsertGuardrails` throw-only body (`:1010-1028`), each replaced by a short pointer comment. `getGuardrailsV2` / `upsertGuardrailsV2` untouched.

**DELETED — `shared/schema.ts`:** `pgTable("guardrails", …)` (`:364-388`, with its `guardrails_mode_idx` drizzle index), `insertGuardrailsSchema` (`:2703-2714`), `type InsertGuardrails` / `type Guardrails` (`:3078-3079`). `guardrailsV2` and its schema/types untouched.

**MODIFIED (earlier, `3c5d9789b`) — `server/services/state-awareness.ts:162,:371`:** provenance label `guardrails` → `guardrails_v2`, matching the read at `:255-257` (C-4 finding, disposition 1).

**KEPT, deliberately:** `GET /api/guardrails` (serves the V2 row; A1 held caller question) and its client readers; the whole V2 path; `user_goals_audit`; the `audit_entity_type` label `guardrails` (A3); the `ConfigType` value `'guardrails'` (`config-change-handler.ts:14`); `config-update-service.ts` / `state-awareness.ts`'s own `getGuardrails` symbols (both read `guardrails_v2`); the archived export under `docs/current_state/`.

**Checks run at the change:** tsc 313 = baseline 313 (`node scripts/check-tsc-baseline.mjs`, no baseline change). The ten test files that read these sources and mention guardrails: 179 passed, 4 skipped. No import in `routes.ts` was left used once by the cut (each identifier of the archived block re-counted in the new file).

**NEW — `server/tests/unit/p19-b6-10-legacy-guardrails-retire.test.ts` (reappearance fence):** five predicates (legacy PUT, `upsertGuardrails(`, `pgTable("guardrails"`, `insertGuardrailsSchema`, the two type aliases). Test 1 proves each predicate matches its archived copy; test 2 walks `server/`, `shared/`, `client/src` (tests and `legacy` dirs excluded, >100 files asserted) and requires zero carriers; test 3 is the positive control (GET, `PUT /guardrails-v2`, `getGuardrailsV2`, `upsertGuardrailsV2`, `pgTable("guardrails_v2"` present). Mutation: with `HEAD~`'s `routes.ts` restored, test 2 fails naming `routes.ts: legacy PUT`. (It also caught my own pointer comment containing `upsertGuardrails (`; reworded.)

**Archives:** six `.removed` files under `1-system-manual/_archive/deleted-code/*.20261223-P19-B6.10.ts.removed`; log entry appended to `DELETED_COMPONENTS_LOG.md`.

## 2. Migration D and its rollback — held in `Claude Comms and Packages/Batch Completion/P19_B6_10_EVIDENCE/migration-review/`

**Why not `drizzle/migrations/` yet:** `db-migrate.ts` applies every unapplied `MANIFEST.txt` name and `dt-deploy` runs it on every deploy, so a listed D drops the table at the next deploy by any session. At PM's slot the pair moves unchanged (`git add -f`), forward file into `MANIFEST.txt`, rollback in git beside it; never in `dt-deploy-allowed-orphans.txt` (C-1(b)).

**Forward D** (`BEGIN` … `COMMIT`): a guard that raises `P19-B6.10 D refused: % view(s) depend on public.guardrails` (any `pg_rewrite` rule of another relation depending on the table) and `… % foreign key(s) reference public.guardrails` (`pg_constraint.confrelid`); then `DROP TABLE public.guardrails;` with **no CASCADE**.

**Rollback** (header in the 2e form: run before the 2e, 2c, 2a rollbacks): recreates the 16 columns with live defaults, `guardrails_pkey`, `guardrails_mode_unique`; inserts both live rows by id (live `962d6cc2-…`, paper `969a74fe-…`, values read through `dt-sql` 2026-12-23); deletes D's `_migrations` row.

## 3. Rehearsals (C-3) — `P19_B6_10_EVIDENCE/README.md`, results JSON committed beside the scripts

Local PostgreSQL 17.5 embedded build (staging 17.6); each file sent as one query string as `db-migrate.ts:193` does; sizing rollbacks + MANIFEST read from git `HEAD`, D pair from `migration-review/`.

| scenario | result |
|---|---|
| **A, upgraded** (seed = live columns, constraints, enum labels, rows of guardrails/guardrails_v2/goals_presets, `_migrations` with 2a/2c/2e; `search_path=public`, `TimeZone=UTC` pinned in-session): D → D rollback (columns, constraints, rows equal to the live export) → 2e → 2c → 2a | PASS — `v_guardrails_transitional` returns live and paper, every `legacy_*` non-null (live 1000.00/10.00/1158.09/0.53/15/5/false; paper 150.00/10.00/10.00/0.53/7/5/false); `_migrations` ends empty |
| **B, order control** (C-1(a)): skip D's rollback | 2a rollback fails `relation "guardrails" does not exist`; view absent; 2a rolled back whole |
| **C, guard controls**: dependent view, then FK | D refuses each (`1 view(s)`, `1 foreign key(s)`), table survives, D drops once clear |
| **Fresh**: all 246 MANIFEST files at HEAD (66 skip-marked, recorded not run), then D → D rollback → 2e/2c/2a | PASS — view rebuilds; guardrails holds both rows; four ledger rows gone; view rows = guardrails_v2 rows (0) |

Stand-ins (stated in the README): six empty hosted roles; pgvector replaced in the initial schema for `semantic_memory.embedding` only (4 substitutions, counted in the result). Not shown: 17.6 itself; lock waits under traffic; on a fresh database the rollback inserts the two staging rows into a table that started empty (it is a staging rollback).

## 4. Judgement calls to attack

1. **D's guard vs no CASCADE.** The guard repeats what a bare `DROP` would refuse anyway (a dependent view or FK fails a non-CASCADE drop). I kept it for the named error; is it redundancy you want removed, or kept?
2. **The rollback restores live's `guardrails_mode_unique`, not the drizzle definition's `guardrails_mode_idx`.** The deleted pgTable did not match the live table; I matched live, since the rollback restores staging.
3. **Hard-coded row values in the rollback** (taken from a 2026-12-23 read). The rows have been static since 2025-12-04 and nothing writes the table; if they change before the slot the rollback would restore the 12-23 values. Re-read at the slot, or accept?
4. **Fence scope.** It excludes `tests` and any `legacy` directory and does not scan `scripts/` (outside the TypeScript programs). Wide enough?
5. **NEW's optional mechanical guard** (C-2 note): a refusal inside the rollback chain while the view would be rebuilt against a missing table. Not built; the header note plus scenario B's proof carry it. Want it?
