# B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) — Step 4 change list

**READY AT:** `origin/migration/aws-supabase` @ `c57937bc06c25e058c535d9fa7f20fb8bf4e5ac0` (the batch commit; this change list's own fill-in commit follows it and touches only this file).
**Diff:** `git diff c57937bc0^ c57937bc0` — 18 paths (13 code/migration, 3 test files, the pre-audit §9.1 record line, this change list). No untracked file outside the change set (`git status --porcelain` shows only `.claude/launch.json`, local config).

## ⛔ BEFORE ANY RELEASE THAT CONTAINS THIS CODE (PM, `1586501062037344338`)
**R-1 (rows per trading mode) and R-2 (system_context's unique rules and constraints) must be read on staging and recorded BEFORE ANY release that contains this code goes out — not only this batch's own deploy.** The migration REFUSES on a duplicate row for a mode, and a refusal stops whichever deploy carries it, including someone else's. The same line is in the migration header.

## Dispatch header
| # | field | value |
|---|---|---|
| i | DECLARED CHANGE-CLASS | `architecture` (scope header) |
| ii | DOC SET (architecture, row by row) | SCOPE **present** `Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_SCOPE.md` · PRE_AUDIT **present** `Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_PRE_AUDIT.md` · COMPLETION_REPORT **absent** (Step 11) · BATCH_CATALOG **absent** (Step 10) · PHASE_HISTORY **absent** (Step 10) · SYSTEM_MANUAL **absent**, REQUIRED at Step 10 (one-row-per-mode invariant, boot refusal) · SYSTEM_IMPACT_MAP **absent**, REQUIRED at Step 10 (system_context writers/readers, the new boot check and alert keys) · PHASE_19_PLAN **absent** (Step 10) · shared MEMORY + MEMORY_CC_B **present** (position block, memory commit after this push) · Langston MEMORY **absent** (Step 10) · CHANGES_AND_FIXES judged at Step 10 · plan row `SPRINT_TO_LIVE_PLAN` 2a0j **updated** to Step 3 in the batch commit |
| iii | STEP-2 REFERENCE | `Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_PRE_AUDIT.md` at `c57937bc0`; PROCEED `1586499956196249745` rendered at `c894ef0e1`, confirmed at `450655bac` by `1586503245549928617` (§9.1) |
| iv | PM TERMS | Steps 3-5 offline (`1586501062037344338`): code, unit tests, Step 4, Step 5 CI. **Parks before Step 6.** No staging or database read and no deploy before PM's release-done post; the migration is not run anywhere on staging. On release-done: row 107 Step 9 first, then R-1..R-5. |

## 1. Langston's Step-2 conditions → where each landed
| # | condition | landed |
|---|---|---|
| **C-1** | the migration guard accepts the target state, so a re-run after a commit-then-ledger failure is safe | migration `$guard$`: refuses only when the non-primary unique set is non-null AND not exactly `{system_context_trading_mode_key}`; if the key exists its def must be `UNIQUE (trading_mode)`; seed, `ADD CONSTRAINT` and `DROP INDEX` are all conditional. Test **D-1** re-runs the file on the CI database (already migrated by the manifest) inside a rolled-back transaction. |
| **C-2** | the key-absent arm gets its own dedupe key | `system-context-alerts.ts`: `SYSTEM_CONTEXT_MODE_KEY_ABSENT_KEY = 'system-context-mode-key-absent'`, distinct from `system-context-duplicate-rows`; tests **I-3/I-4** (each arm raises only its own alert) and **C-2** (all four keys pinned). |
| **C-3** | the rollback header says revert the code first | rollback file header: code first, because the boot check refuses to start without the key; then the file. |
| **C-4** | a genuine insert from the upsert is loud | `upsertSystemContext` returns `inserted: sql\`(xmax = 0)\`` beside the columns; `inserted` ⇒ `[ROW_REINSERTED]` log + critical `system-context-row-reinserted:<mode>` alert naming the written fields; `inserted` is stripped from the returned row. Tests **S-4** (no alert on update, no `inserted` key) and **S-5** (alert on insert). Precedent: `alerts-service.ts:91`. |
| **C-5** | correct the trip-failed body in daily-loss-budget | `daily-loss-budget.ts` ~:344: "The system will retry on the next closed trade" replaced — if the kill switch was saved tripped, nothing retries it. |
| **ruled on reported fact** | prove drizzle drops a non-column key | test **S-3**: the REAL `updateSystemContext`, built by drizzle's own mock driver, emits `update "system_context" set "baseline_mode" = $1, "updated_at" = $2 …` for `{ baselineMode, lattiLastAnchorTime }` — no `latti` anywhere in the emitted SQL. This is why P-10 removed the field rather than "fixing" its write. |
| Q-1 / Q-2 | KEEP the ON CONFLICT upsert; KEEP the key-absent arm fail-closed | both kept as ruled. |

## 2. What each plan item became (pre-audit §6)
**P-1 — migration** `drizzle/migrations/2026-12-26-b-system-context-row-invariant.sql` (NEW, registered in `MANIFEST.txt`) + `…-rollback.sql` (NEW, tracked, not in the manifest). One transaction, `lock_timeout 5s`, `SHARE ROW EXCLUSIVE` from the duplicate check to COMMIT. Refuses on duplicates (never picks a survivor); seeds a missing paper/live row with column defaults (`is_engine_active=false`); adds `UNIQUE (trading_mode)`; drops `system_context_trading_mode_idx`; a final check block asserts paper=1, live=1 and the key's def.

**P-2 — schema** `shared/schema.ts`: `tradingModeIdx` → `tradingModeKey: unique("system_context_trading_mode_key").on(table.tradingMode)`; `isEngineActiveIdx` removed (the database never had it: `2026-04-22-initial-schema.sql` creates only `last_mode_change_idx` and `trading_mode_idx`); header comment corrected.

**P-3 — storage** `server/storage.ts`:
```ts
// BEFORE (updateSystemContext)
    const [updated] = await db.update(systemContext).set({ ...updates, updatedAt: new Date() })
      .where(eq(systemContext.tradingMode, mode)).returning();
    return updated;
// AFTER
    ...returning();
    if (!updated) {
      throw new Error(`${SYSTEM_CONTEXT_ROW_MISSING_TAG} no system_context row for mode=${mode}; refused to write ${Object.keys(updates).join(', ') || '(no fields)'}`);
    }
    return updated;
```
```ts
// BEFORE (upsertSystemContext): select by mode, then update or insert — two statements, racy
// AFTER: one statement
    const [row] = await db.insert(systemContext).values(data as InsertSystemContext)
      .onConflictDoUpdate({ target: systemContext.tradingMode, set: { ...data, updatedAt: new Date() } })
      .returning({ ...getTableColumns(systemContext), inserted: sql<boolean>`(xmax = 0)` });
    const { inserted, ...context } = row;
    if (inserted) { console.error(`[B-SYSTEM-CONTEXT-ROW-INVARIANT][ROW_REINSERTED] …`); await raiseSystemContextRowReinsertedAlert(data.tradingMode, Object.keys(data)); }
    return context as SystemContext;
```

**P-4 — tripKillSwitch** `guardrail-policy.ts`: step 2's flag write is wrapped; on failure `[FLAG_WRITE_FAILED]` + critical `kill-switch-flag-write-failed:<mode>` and the trip CONTINUES to the pool clear and `stopActiveEngine`. Before, an uncaught throw aborted steps 3-6 after step 1 had persisted the trip — an unflattened book that the daily-loss evaluator then never re-trips. The live-branch warn now reports whether the flag was written (`flagWritten`), so it cannot claim `isEngineActive=false` after a failed write.

**P-5 — boot check + initialize.**
- `server/startup/invariants.ts`: `assertSystemContextRows(deps?)` — duplicates or no unique key on `trading_mode` ⇒ alert, then throw `[SystemContextRowViolation] … — refusing to start`; a missing row ⇒ `system-context-row-missing:<mode>` alert and boot continues. Not gated by `SINGLE_TENANT`. The key read checks `pg_index` for a unique, non-primary, single-column, non-partial index on `trading_mode`.
- `server/index.ts`: called right after the B72 warm-up, through `withBootRetry` (re-runs only on connection-class errors; the violation is a plain Error, so it exits), own catch with `process.exit(1)` — before the VTS start, the paper-engine resume and `tradingStateSync.initialize`.
- `trading-state-sync.ts` `initialize`: any missing row ⇒ alert per mode, mode paper in memory, **nothing created and nothing adopted** (before: live was adopted when only paper was missing; both missing ⇒ `setTradingMode` created a paper row). Both present ⇒ unchanged.

**P-6 — `setAssetClassActive` KEPT** (Langston's grade): a missing row now rejects with the row-missing error before the broadcast. Test **P-1**.

**P-7 — `active-engine-service.ts`**: the KNOWN LIMIT comment in `raiseEngineFlagWriteAlert`'s doc replaced — the update now throws `[SystemContextRowMissing]` and reaches the conservative alert form.

**P-10 — `routes.ts` new-simulation path**: writes only `{ baselineMode: 'per_simulation' }`; the false "Baseline reset successfully" log removed (no anchor is stored, S-3 proves the field never reached SQL). The continue path's per_simulation branch no longer writes.

**P-11 — `routes.ts`**: the two DIAGNOSTIC reads use `getSystemContext(mode)`.

## 3. Tests (P-8)
| file | cases | what it runs against |
|---|---|---|
| `server/tests/unit/b-system-context-row-invariant.test.ts` (NEW, 15) | S-1..S-5 storage, I-1..I-7 + C-2 boot check, B-1 boot order | the REAL storage methods over drizzle's `drizzle.mock()` builders behind a recording proxy, so each assertion reads the SQL drizzle would send (`.toSQL()`); the boot check with injected reads/raisers; `index.ts` source order |
| `server/tests/unit/b-system-context-row-invariant-callers.test.ts` (NEW, 7) | T-1, T-1b, T-2 initialize · K-1, K-2 tripKillSwitch · P-1, P-1b setAssetClassActive | the real services; storage stubbed to throw the same tag error the storage contract emits |
| `server/tests/integration/b-system-context-row-invariant-migration-db.test.ts` (NEW, 7) | D-0..D-6 | **CI Postgres** (`isTestDb` guard; hard-fails in CI if unreachable). Each case in one transaction, ROLLED BACK; the file's BEGIN/COMMIT stripped. **Skips locally — no Postgres on this laptop. Its first real run is this push's CI.** |

**Mutation checks** (each mutated, run, file restored — all six failed as intended): revert the update throw ⇒ S-1 fails · re-add a pre-read to the upsert ⇒ S-4 fails · make the missing-row arm throw ⇒ I-2 fails · wrap the check in a `SINGLE_TENANT` guard ⇒ I-5 fails · move the boot call below the resume ⇒ B-1 fails · rethrow in the tripKillSwitch catch ⇒ K-1 fails.

**Existing suites re-run green** (8 files): b-engine-heartbeat-dead-paths, b-engine-stop-duration-column, b-xstock-paper-reset-routes, p19-b6-5a, p19-b6-5b, p19-b8-2, p19-b6-daily-loss-budget, b-tec-prime-boot-race. None asserted the old silent behaviour. Full local suite (unit + integration, before the push): 551 files pass, 17 fail, 9 skip. Every failure is this laptop's environment: no local Postgres (ECONNREFUSED 5432 — the integration files, b63-item12/16, b-staging-liveness-watch, b-orch-bar-time-replay, b-disk-file-tiering-amendment1, watchdog-alert-queue), 5 s timeouts under full load (regime_mapping_integrity, canonical_source_lock, b-b75-count-gate, b-db-pool-guard-p3 — all four pass when re-run alone), and two that read files this batch does not touch (b-tsc-baseline-fix: a script parse error; b-stale-book-gap-ring: a source fence over its own service). CI is the gate.

## 4. tsc baseline
`node scripts/check-tsc-baseline.mjs`: **309 vs baseline 313, "OK — no regressions"**. The four that went: `routes.ts` TS2345 3→1 and TS2353 2→0 — the `lattiLastAnchorTime` write and the per_simulation writes P-10 removed, as predicted at Step 2. tsc still reports other `routes.ts` errors, so it is reading the file and the drop is genuine.

## 5. Judgement calls I want attacked
1. **The boot check's key test is LOOSER than the migration guard.** `readModeKeyPresent` (invariants.ts, the `pg_index` read) accepts ANY unique, non-primary, single-column, non-partial index on `trading_mode`, not only the named constraint; the migration accepts only `system_context_trading_mode_key`. My reasoning: the boot check's job is "can a second row for a mode exist?", which any such index answers; the migration's job is "is this the database I was written against?". Is the asymmetry right, or should boot also pin the name?
2. **tripKillSwitch continues after a failed flag write (K-1).** The alternative is to stop and page. I chose continue because step 1 has already persisted the trip and the engine stop is what flattens; aborting leaves the book open with nothing retrying.
3. **initialize never adopts live when the paper row is missing**, even when the live row's lastModeChange is newer — mode stays paper in memory and the alert names the missing row. Correct, or should it refuse to start like the duplicate arm?
4. **D-0 asserts the CI database's state after the manifest run** (paper=1, live=1, key present, plain index absent). That assumes CI's database is freshly migrated per run (a new service container) and that no earlier test file inserted a system_context row before this one runs. If you see a test that inserts one, D-0 and D-5 are order-dependent.
5. **The boot check runs through `withBootRetry`.** A connection-class error waits and retries; a violation exits. I.6 pins that the violation is not classified as a lost database.

## 6. Not established by this push
- The migration has run only against CI's freshly built database, never against staging's real rows — that is R-1/R-2, after release-done.
- K-1 proves the trip continues past a failed flag write in a unit test; a real failed write on staging is not exercised.
- The boot check's production reads (`readCounts`, `readModeKeyPresent`) are covered by code review only; the unit tests inject them, and no test runs their SQL against Postgres.

## 7. Step-4 fold (Langston PROCEED to Step 5, `1586513886566424690`)
- **FINDING-1 (before Step 6), folded.** Kill-switch state lives in `guardrails_v2` (`setKillSwitchState`), never in `system_context`. Corrected: the alerts-module header, the duplicate body ("engine flag or per-class gate"), the row-missing body (names the engine-flag writes, incl. the trip's engine-off step, and says the kill-switch state is stored elsewhere and unaffected), and the re-insert body, which now names the default that matters: `active_asset_classes` comes back EMPTY, every class OFF even if the flag reads on. Same correction in the forward and rollback headers and the storage comment.
- **Test F-1** (callers file) pins it: no body claims kill-switch state on this row apart from that disclaimer; the re-insert body names `active_asset_classes` and "every asset class is OFF". Mutation: against the `c57937bc0` wording F-1 fails.
- **Judgement (1) hardening, taken:** `readModeKeyPresent` adds `indisvalid AND indisready`.
- **Nit, taken:** `SYSTEM_CONTEXT_ROW_MISSING_TAG` moved below the import block.
- **§6 addition (his):** nothing exercises `readCounts` / `readModeKeyPresent` against Postgres; a wrong answer refuses boot, except a looser index masking an absent key, which is judgement (1) by design.
- **Also at Step 3:** `.tsc-baseline.json` regenerated at `e9a47d969` (313 -> 309, only the routes.ts counts).
- Unit 15/15 + callers 8/8; tsc 309 vs 309.

## 8. Owed reads R-1..R-5 — RESULTS (2026-12-27, PM slot 4 `1586691061009358949`, start `1586703425121427507`, finished `1586710105318097018`)
Staging serves `cb572666b` (does NOT contain this batch). Read-only throughout: `dt-sql` (one file of six SELECTs under a 30 s statement limit, 11:12:57Z), log reads, one file hash, the app process's environment. dt-sql unlocked before and after.
- **R-1 rows per mode:** `paper` 1 (`is_engine_active` true, created 2025-10-19, updated 2026-10-06), `live` 1 (false, updated 2026-06-10). **No duplicate ⇒ P-1's duplicate guard passes on staging today.** Positive control: `portfolio_state` by `mode` = paper 1, live 1.
- **R-2 rules:** one constraint, `system_context_pkey PRIMARY KEY (id)`; indexes `system_context_pkey` (unique), `system_context_last_mode_change_idx`, `system_context_trading_mode_idx` (both not unique). **Matches the 2026-11-24 database-map snapshot (§0 row 8); no non-primary unique rule ⇒ P-1's second guard passes and the migration takes the add-constraint path.** ⚠️ **`enum_range(null::trading_mode)` = `{live,paper,passive,learning}` — FOUR values, not the two the blind-spot line compared.** No consequence for this batch: the seed inserts only `paper` and `live`, the boot check loops over `['paper','live']` (`invariants.ts:143`), `UNIQUE (trading_mode)` allows at most one `passive`/`learning` row and none exists (R-1). Blind-spot line 1 is corrected to this at Step 10.
- **R-3 per-class flags (F-6, SIM :209):** paper `{"crypto_spot": true, "xstock_spot": true}` written 2026-10-06 15:53:00Z; live `{}` written 2026-06-10 10:49:30Z.
- **R-4 logs:** 69 retained files (out Dec 20 12:01Z → now, error Nov 28 → now), one decompress per file. `Initialized (mode=paper)` **3** lines, all `[TradingStateSync]` at the one retained boot (2026-12-27 09:12:41Z) — this is the positive control that the read sees boot lines; `Initial setup` **0**; `Failed to verify engine inactive state` **0**. `LIVENESS_SPLIT` 87,741 lines (86,374 rotated + 1,367 current), and in the current `error.log` every one is the `[vts-audit]` variant (`vtsTradingActive=false vs anyDbActive=true`) — a different witness (VTS flag against the database engine flag), not a missing-row symptom; the rotated files' variant split was not counted. **Limit: one boot in the window, so "the create-paper arm never ran" holds for that boot only.** Installed `/usr/local/bin/dt-deploy` sha256 `7edd35d4…2a89` = the blob at `origin/migration/aws-supabase`; `db:migrate` sits at its `:530-532`, as in `scripts/dt-deploy.sh`.
- **R-5 `SINGLE_TENANT`:** absent from the process's exec environment, set `true` at `/home/deploy/dawntrader/.env:17` and loaded by `dotenv` at `server/config/index.ts:3` (absent would also read true, `:16`). The 09:12:42Z boot logged `Verifying single-tenant database invariants...` then `✅ Single-tenant database verified` ⇒ **`assertSingleTenantDB` is running its check on staging today**, so the new existence/uniqueness check sits behind a live gate (row 172 note).
**Change-list gate (header):** R-1 and R-2 are now read and recorded; any release carrying this code may proceed past that line. The batch stays held at Step 6 under KD-185 and the Jan 6 21:17Z no-deploy window.
