# DELETED COMPONENTS LOG

> **Tier-2 governance (Kyle directive 2026-06-13).** When legacy code is removed, it is recorded here — never left stubbed/commented/deprecated/lingering in the live tree. Each entry: what was removed, why, the blast-radius verification that proved it safe, the archive copy path, and the removal commit. Archived copies live under `1-system-manual/_archive/deleted-code/` with a `.removed` suffix (non-compilable). The git history is the authoritative full archive; the `_archive` copy is for quick browsing.
>
> **Why this exists:** lingering legacy code creates confusion and the risk that dead paths accidentally re-enter the live system. See CLAUDE.md §5 rule 18 (legacy-removal policy, 2026-06-13 strengthening).

---

## Crypto birth OFF switch — Phase A code removal (B-PRICE-SIDE-BY-JOB 8c-OFF-REMOVAL)

The `crypto_birth_sided_enabled` reader, field, active birth OFF branch, switch-only boot field and switch tests supported the 8c dark launch. KD-91 enabled sided birth. The registered week was NO-RESULT with no stop trigger, and Coltrane discharged the hold at `34fec1121b8127fc987ab85c837cf31e366169e7`.

Phase A changes all four consumers to the three retained controls and preserves P7 and the shared midpoint decoder. Phase B alone removes the row after exact Phase A is proven live. The reviewed release refs and proofs are recorded in `B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_CHANGE_LIST.md`. Recovery source: `_archive/deleted-code/b-price-side-by-job-8c-off-removal/crypto-birth-sided-switch-2026-11-24.md`, with exact originals at `40d06d3661da2690a58ea10e2a2e832555030d70`.

## `pm2-logrotate` — the PM2 log-rotation module on staging — UNINSTALLED 2026-11-20 (B-DISK-FILE-TIERING P9, CC-A)

**What:** the `pm2-logrotate` 3.0.0 module (PM2 module id 2, user `deploy`), which rotated `/var/log/dawntrader/error.log` and `out.log`. Not code in the repo: a runtime module installed on the staging box, removed with `pm2 uninstall pm2-logrotate` at 2026-11-20T21:41Z, after the deploy of `4456f515d07a1e7b1310a767bd7e1d645f565411`.
**Why:** P9 replaces it with `dawntrader-logrotate.timer` (hourly) running logrotate on `/etc/dawntrader/logrotate-app.conf` with its own state file. Two rotators on one file is the failure P9 exists to remove, so the module goes in the same step the timer is enabled. The replacement also covers what the module could not: a per-stream count (error 30 days, out `maxage 7`), the two nightly job logs the storage health check reads, and the SQE rejection diagnostic.
**Blast radius:** the module's settings were read before removal (below). Its archives (`error__<date>.log`, `out__<date>.log`) keep their names: the new config's `dateformat __%Y-%m-%d_%H-%M-%S` + `extension .log` produces the same shape, so the readers that open them by name (`p4c-window-extract.py`, the `workflow-07-verify-cc` D+1 rule) are unchanged, and the old archives age out under the new counts. Verified after removal: `pm2 ls` lists no `pm2-logrotate` (count 0); the dry run (`logrotate -d`) considered all four stanzas and rotated nothing; a scratch replica forced three times kept exactly 2 archives, compressed one rotation late, and carried the job log's mtime back; `dt-install-drift` PASS with the five new files matching the deployed commit.
**Restore path:** `su - deploy -c 'pm2 install pm2-logrotate'`, then the settings it ran with — `max_size 1G`, `retain 14`, `compress true`, `dateFormat YYYY-MM-DD_HH-mm-ss`, `workerInterval 30`, `rotateInterval 0 0 * * *`, `rotateModule true` (each as `pm2 set pm2-logrotate:<key> <value>`) — and `systemctl disable --now dawntrader-logrotate.timer` FIRST, so the two never run together.
**Archive:** none — a runtime module, not repo code; the settings above are its whole configuration.
**Left intentionally:** `/home/deploy/.pm2/pm2.log` (its reader `scripts/analysis/xs_frame_extract.sh` reads it as one file; **Step-10 review, 2026-11-22: kept unrotated** — 176,189,584 B since 2026-03-30, about 0.74 MB/day, and rotating it would cut that reader's reach; change list "Step 10") and `/home/deploy/.pm2/logs/` (nothing writes there after the uninstall).

## `server/scripts/b8-5-measurement-override.ts` and `b8-5-tune3-anchor.ts` — the two one-off paper re-anchor scripts — DELETED 2026-11-05 (B-BALANCE-SESSION-PAIRING, `#618` leg 1, CC-C; pre-audit P6, Langston Step-2: "delete, don't flat-check")

**What:** the two 43-line one-off scripts that minted the paper `measurement_override` anchors v2 (2026-07-15, $2,400) and v3 (2026-07-16, $2,250) through `executeReanchor`.
**Why:** B-BALANCE-SESSION-PAIRING's money-held figure treats an anchor value as cash NOT committed to paper positions at the event, adding back the entry cost of positions open then (pre-audit A4). Measured: v2 was minted with 7 positions open ($399.30 at entry) and v3 with 10 ($2,089.18), so these scripts never required a flat book. They could still mint an anchor with positions open; the one live operator path, `server/scripts/paper-reset-3000.ts`, refuses unless every paper position is flat (`:33-37`). Deleting them leaves `measurement_override` with that one writer.
**Blast radius:** census at the ref, tests excluded: no code imports or runs either file — the only mentions are governance documents (`BATCH_CATALOG.md`, the `P19-B8.5d` scope and completion report, the `B-LOSS-WINDOW-OPERATOR-CLOSES`, `B-SIZING-DEC-RESTORE` and this batch's pre-audits), the 2026-07-15 migration `2026-07-15-p19-b8-5-measurement-override-sizing.sql` (a comment) and `MANIFEST.txt` (that migration's name). Re-derived by Langston at Step 2 ("no code importer"). Neither is in `package.json`.
**Archive:** `1-system-manual/_archive/deleted-code/b8-5-measurement-override.20261105-B-BALANCE-SESSION-PAIRING.ts.removed` and `b8-5-tune3-anchor.20261105-B-BALANCE-SESSION-PAIRING.ts.removed` (written from the ref).
**Left intentionally:** the v2/v3 ledger rows (history; the money-held figure reads only the anchor in force, v5); the 2026-07-15 migration and its `MANIFEST.txt` line (applied history, forward-only).

## Three alert-transport values, the sweep's `reused` field and its whole-path `already-active` short-circuit — DELETED 2026-10-17 (B-B75-EXPORT-COMPLETENESS, `#1195`, CC-A)

| removed | file | why, and the blast-radius proof |
|---|---|---|
| `'governance-checker'`, `'dispatcher'` and `'api'` in `ResolveTransport` | `server/services/system-alerts.ts` | **No caller passes any of them, and no stored row carries them:** every resolve call site hands `cli`, `engine` or `timer-script`, and `resolved_by_transport` over all 2,104 queue rows is cli 1726 / engine 109 / null 269 (Langston's read). A value with no writer and no stored instance is a dead enum branch. ⚠️ **`B_GOV_INTEGRITY_1_COMPLETION_REPORT.md:30` records `governance-checker` as deliberately kept** — that record is now superseded by this entry and is not rewritten. The *actor* `governance-checker` in `ALERT_ACTORS` is unaffected. |
| `reused: boolean` on `ArchiveOutcome` | `server/scripts/b75-retention-sweep.ts` | it had no reader: a declaration and two writes (Langston, Step 2). It was replaced by the `kind: 'exported' / 'reused' / 'skipped'` union. |
| the whole path's `if (existing.state === 'active') return skipped` | `server/scripts/b75-retention-sweep.ts` (was `:703-714`) | it returned BEFORE the resume decision, so an `active` label with live rows was silently skipped. The whole path now reaches `decideExistingCopy` through `archiveOneObject`, which skips only an EMPTY label (measured by a LIMIT 1 probe) and refuses otherwise. `getManifestRow` had exactly two callers, `:703` and `:517` (Langston's census). |

Archive copies: git history is authoritative (`fef7f0cc7` and its parents). The removed lines are small and are quoted in the change list (`Claude Comms and Packages/Change Lists/B_B75_EXPORT_COMPLETENESS_CHANGE_LIST.md`), so no `.removed` file was kept.

---

## The four AI-orchestrator routes and the AI Transparency page pieces that depended on them — DELETED 2026-10-17 (B-ORCHESTRATOR-ROUTES-REMOVAL, `#1210`, sprint row 59g1)

**What:** `server/routes.ts` — `GET /orchestrator/telemetry`, `GET /orchestrator/analysis`, `POST /orchestrator/analyze`, `POST /orchestrator/audit` (203 lines). `client/src/pages/ai-transparency.tsx` — the telemetry and analysis queries, the analyze and audit mutations, the tab header (urgency badge, "Trigger Analysis", "Run System Audit"), the telemetry gate and its five cards (System, Trading, AI, Active Goals, Active Guardrails), the System Audit Report card and its `auditReport` state, the AI Analysis tab (trigger + content), and `getSeverityColor` (its one caller was in that tab — found orphaned by Langston at Step 4). `.tsc-baseline.json` — three messages ×6 that lived in the audit route (335 → 329).
**Why:** each route `await import()`ed `server/orchestrator/orchestrator`, the GPT-4o reviewer deleted 2025-11-05 in `b5eba38a7` (the 3,145-file purge; System Manual §22 records the retirement as deliberate). All four returned 500 *Cannot find module* since. The audit route did its own work but died at one unused import, and repaired it would still have printed a 0 MB database as healthy (`storage.getDatabaseStatus` does not exist) and a hard-coded `ai.orchestrator.status: 'running'`, while one `fail` on a missing OpenAI key would set the whole report CRITICAL — Langston ruled (4) remove.
**Blast radius:** entry points enumerated first, repo-wide, tests excluded — four HTTP registrations, one consumer file; no timer, cron or subscription. State-write census: none of the routes wrote anything; the page's `auditReport` and query caches had no reader outside the deleted pieces. Live `/orchestrator` routes kept: `learning-summary`, `logs` (GET/POST/PATCH), `updateGoal`, `updateStrategy`. The Formula Health card, live but hidden inside the dead gate, is now drawn. Tests: `server/tests/unit/b-orchestrator-routes-removal.test.ts` (the discriminating tests fail against the original files); `tsc` baseline 329 = 329.
**Archive:** `1-system-manual/_archive/deleted-code/b-orchestrator-routes-removal.removed`.
**Left intentionally:** the `ai_orchestrator_logs` table and its live readers/writers (the `logs` routes); the tab label "AI Command Center"; `paperPositionsLoading` (destructured and unused BEFORE this batch — not orphaned by it).

---

## The RTB `'queued'` status reads, the promotion clean-up, the expired clean-up and three `rtb_signals` columns — DELETED 2026-10-17 (B-RTB-QUEUED-STATUS-SWEEP, `#1204`, sprint row 59g)

**What:** in `server/core/rtb/ready_to_buy_service.ts` — `registerPromotionHandler`, `promotionHandlerRegistered` and the constructor call; `removeSignalBySymbol`; `cleanupExpiredSignals`; the `'queued'` leg of `getQueuedSignals`; the unused `eventBus` / `PromotionEvent` import. Its three callers' blocks: engine start (`active-execution-engine.ts`), startup Step 3 (`startup/trading-bootstrap.ts`), the force-refresh route (`routes.ts`, with its `expired=` log field and `expiredCount` JSON field). `tcl_watchdog.ts` `getLivePoolCount`'s `queued` term and log field. `routes.ts`: `'queued'` out of the queue-depth `IN` list and the whole `uiStatus` field. `server/storage.ts` `updateRtbSignal` (its only production caller was `removeSignalBySymbol`). Client `ready-to-buy-table.tsx`: the `|| 'queued'` fallback, the `promoted` / `expired` colour arms, and `'executed'` / `'queued'` / `'promoted'` / `'expired'` from the status union. `shared/schema.ts`: `status`'s `.default("queued")`, and `promotedAt`, `expiredAt`, `promotedTradeId`. Database (two migrations, expand/contract): `2026-10-17-b-rtb-queued-status-sweep.sql` — `status DROP DEFAULT` (deployed `162ae0537`); `…-part2.sql` — `DROP COLUMN promoted_at, promoted_trade_id, expired_at` (deployed `0dabe1a78` 2026-10-17T14:12:52Z, after the build that stops naming them).
**Why:** they served a status no row carries. Since Directive 8.8.4-A3.R8 (2025-12-18) RTB rows are written `active` (admission) and `reconfirmed` (refresh), and expiry is an immediate DELETE since A3.R9.0 — so `removeSignalBySymbol` matched nothing (its `rtb:cleared` broadcast never fired), `cleanupExpiredSignals` always returned 0, the TCL `queued` term was 0 every call, and the three columns had no reachable writer. Staging 2026-10-17: 0 `queued` rows; 0 non-null of 21–22 on all three columns (`block_reason` 22/22 as the positive control, Langston).
**Blast radius:** entry points enumerated first, repo-wide, tests excluded — exactly four (the constructor, engine start, startup bootstrap, the force-refresh route); no timer, cron or other subscription. **State-write census (§9.5(a-ii)):** every deleted piece is a writer with no surviving reader, or whose readers have another live writer — `promoted_at`: no reader anywhere; `rtb:cleared`: the client listener stays fed by `clear-routines.ts:27`; `PROMOTION`: two other subscribers keep their own; `recordQueueRemove`: five other writers; `uiStatus`, `expiredCount`, the `queued=` log field: zero readers (Langston, tree-wide). Before part 2, Langston re-derived at `07bf5d37b` that the running build names none of the three columns, and on staging that no index, constraint, view or trigger names them. `tsc` baseline 335 = 335. Step 7: refresh writes 21/21 under the new shape, 0 column errors; part 1's insert control 29 upserts with `status='active'`.
**Archive:** `1-system-manual/_archive/deleted-code/b-rtb-queued-status-sweep.removed`. Rollbacks (tracked): `…-sweep-rollback.sql` (restores the default) and `…-part2-rollback.sql` (re-adds the three nullable and empty, appended at the end of the table — not a positional restore).
**Left intentionally:** the four enum values `queued`, `promoted`, `expired`, `rejected` stay in `rtb_signal_status` — Postgres cannot drop an enum value without recreating the type on a live table; `shared/schema.ts` says they are labels only, written by nothing. `rtb_shadow_pairings.promoted_trade_id` (a different table, a live `?? null` writer, 0 non-null) — `#1124`, plan row 134a. `finalScore` / `expiresAt` — `#558`. No index was touched, and the drizzle snapshot (`migrations/meta/0001_snapshot.json`) was NOT regenerated — it still lists the three columns and the `'queued'` default beside the four-wide unique index; reconciled with `#1006`, which stays open.

---

## The RTB same-setup tiebreak, `getQueuedSignal` and `skipSelfCheck` — DELETED 2026-10-17 (B-RTB-ADMISSION-TIEBREAK-LIVE, `#1190`, sprint row 59f; Kyle delegated option (b) to CC-B + Langston 2026-10-16)

**What:** in `server/core/rtb/ready_to_buy_service.ts` — `getQueuedSignal(mode, symbol, strategy)`; `queueSQESignal`'s incumbent branch (`[UNPRICEABLE]` / `[KEEP]` / `[REPLACE]`, the R-multiple comparison and its `expireSignal` call); `SQESignalInput.skipSelfCheck`, its log line, and its three doc/comment lines; the stale tiebreak sentences in `rMultipleCore`'s docblock and in the class-check comment. In tests: `skipSelfCheck: true` in `p19-b4a-rtb-assetclass-resolve.test.ts`; `b-sizing-inc2d-legacy-sweep.test.ts`'s order test re-anchored from the deleted `expireSignal` call to the upsert (intent kept: the class is checked before the first write).
**Why:** it never ran. `getQueuedSignal` read `status = 'queued'`; since Directive 8.8.4-A3.R8 (2025-12-18) rows are written `active` / `reconfirmed`, and only the plural `getQueuedSignals` was widened. Measured: 0 `queued` rows (Langston 2026-10-12; again 2026-10-17, 21 `reconfirmed` + 1 `active`), 0 `RTB_TIEBREAK` lines in retained logs. The decision (option (b), newest wins) makes the observed behaviour the stated rule; Kyle's 2026-07-24 R-multiple ruling keeps deciding between DIFFERENT setups in `getRankedSignals`.
**Blast radius:** census at `origin/migration/aws-supabase`, tests excluded: `getQueuedSignal` — 1 caller (`:2329`); `queueSQESignal` — 1 production caller (`signal-orchestrator.ts:1506`); `skipSelfCheck` — 0 production setters (1 test); `RTB_TIEBREAK` / the replace reason — 3 emit sites, 0 readers. **State-write census:** the branch's one write was `expireSignal` (a row delete) — never executed; `expireSignal` stays (its other caller `:1759`). `signalRMultiple` / `rMultipleCore` keep their ranker callers (`:1828`, `:2094`). Langston re-derived every count at Step 2 (`5425ff07d`).
**Archive:** `1-system-manual/_archive/deleted-code/rtb-same-setup-tiebreak.20261017-B-RTB-ADMISSION-TIEBREAK-LIVE.ts.removed`.
**Also removed in the same batch (residue, not dead code):** the `finalScore` and `expiresAt` mappings in `upsertRtbSignal`'s conflict SET (`server/storage.ts`) — the insert supplies neither (`#558` A1; R9.3-C), the `#555` class left behind by `#558`. The `final_score` column stays until `#558` Phase B drops it.
**Left intentionally:** `expireSignal`; the plural `getQueuedSignals`; `signalId` unchanged on a re-issue (it keys the refresh state and the ranker map).

---

## `system-health-check-task.ts` — the hourly System Health Check — DELETED 2026-10-02 (B-HEALTH-CHECK-REMOVAL, `#1147`; Kyle directed)

**What:** `server/services/system-health-check-task.ts` (84 lines) and its import + registration in `server/index.ts`; its name in the scheduler-task lists at `server/routes.ts:15962` and `server/storage.ts:2136`; its grandfathered TS2345 in `.tsc-baseline.json` (synced, 339 → 338) and its token in `scripts/classify-baseline.mjs`.
**Why:** Replit-era (`1590221f7`, 2025-10-09) and broken since 2025-10-25 (the trade lookup moved from a user id to a mode; this caller never followed). It measured nothing: the failed-trades read threw hourly and returned 0, the `trades` table it read is empty, and it counted its own 6,578 unresolved `error_logs` rows, so it reported UNHEALTHY every hour. Nothing acted on the verdict. Kyle: delete it.
**Blast radius:** **Census (§9.5(a)/(a-ii), at `origin/migration/aws-supabase`, tests excluded):** code references to the task — `server/index.ts:686` (import) and `:737-746` (registration); its NAME in two task lists — `server/routes.ts:15962` (scheduler-cadence diagnostic) and `server/storage.ts:2135-2136` (`getSystemSchedulerLogs`); its file in `.tsc-baseline.json:576` (the grandfathered TS2345) and in `scripts/classify-baseline.mjs:145`'s file-classifier regex. **No test references it** (grep over `server/tests`, `server/__tests__`, `tests`: none). `routes.ts:15139`'s `GET /system/health` is a DIFFERENT, unrelated endpoint and stays. **State it writes:** `error_logs` rows with `error_type='system_health'` (6,578, none resolved). **Readers of that state:** `diagnostics/metrics.ts:185-190` counts unresolved last-hour `error_logs` into an `errorRate` (`analyzer.ts:111` flags at >10) — removing the writer LOWERS that rate toward truth and breaks nothing; the UI error-log lists filter on a user id these rows do not carry (`routes.ts:15535`); `cle-orchestrator.ts:581-586` keeps only types containing 'error'. The scheduler also writes one `ai_transparency_log` row per run under the task's name — read only by the two name lists above, which drop the name in the same change.
**Archive:** `1-system-manual/_archive/deleted-code/system-health-check-task.ts.removed` (written from the ref).
**Left intentionally:** the 6,578 existing `system_health` rows (history, inert); `GET /system/health` (`routes.ts:15139`, a different endpoint — ⚠️ but it is the THIRD registration of that path and is shadowed by `:537`; see `#1150`); the second copy of the task table in `sections/PHASE7_SYSTEM_LIFECYCLE_AND_INFRASTRUCTURE.md:392` was updated too (Langston condition 2); the scheduler registry's double first run, which is `#1039`.

## `slippage-fee-model.ts` — four dead methods, their state, and the second `fee_model` resolver — DELETED 2026-09-11 (B-XSTOCK-FEE-CONTRACT, `#1010`; Langston Step-2 ruling 1)

**What:** from `server/services/slippage-fee-model.ts` — `resolveFee` (the file's own `fee_model` reader), `getConfig`, `modelTradeRealism`, `getAggregateStats`, `updatePriceHistory`, the `priceHistory` map, `VOLATILITY_WINDOW`, the `TradeRealism` interface, `calculateFees`' never-passed `makerFeeRate`/`takerFeeRate` parameters, and the unused `symbol` parameter of `estimateVolatility` and `modelSlippage`. Also `server/routes.ts:69`, an import of the singleton that nothing in that file used. **Kept:** `modelSlippage` and `calculateFees`, which the dormant pre-execution validator still calls; `calculateFees` now reads rates through `cost-model.getFrictionForAssetClass`.
**Why:** `getConfig` was one of the two `resolveFee` sites, so keeping it kept a second `fee_model` reader alive — against Langston's binding condition that fee resolution sits behind ONE resolver. The other three methods and the map had no caller at all.
**Blast radius — verified at `18a8b29b6`, re-derived by Langston at `8ae6e98b0`:** every external consumer of the singleton, repo-wide including scripts, client and tests, is `pre-execution-validator.ts:136` (`modelSlippage`) and `:174` (`calculateFees`). `getConfig`, `modelTradeRealism`, `getAggregateStats`, `updatePriceHistory`: zero callers. **State-write census (§9.5(a-ii)):** the only state written was `priceHistory`, written only by `updatePriceHistory` and read nowhere (`estimateVolatility` read its argument, never the map). `VOLATILITY_WINDOW` was read only by the two deleted methods. `TradeRealism` had no importer outside the file. Before the deletion `modelSlippage` had **two** callers — `pre-execution-validator.ts:136` and the internal `slippage-fee-model.ts:225` inside `modelTradeRealism`. The set is closed under that self-reference because `modelTradeRealism` is deleted in the same change, which leaves one caller; that caller drops its first argument.
**Archive:** `1-system-manual/_archive/deleted-code/slippage-fee-model.pre-b-xstock-fee-contract.ts.removed` — the whole pre-batch file, written from the ref (blob `b60c3a02e`), so the deleted methods can be read in context.
**Left intentionally:** the file itself and the validator. Their removal is coordinated by `#300`(b) / `#297` / `#578`, not this batch.
⚠️ **NAME COLLISION — DO NOT CUT THE WRONG ONE:** `server/core/metrics/quality_index.ts:207` exports a LIVE, unrelated `estimateVolatility(high24h, low24h, currentPrice)`, used at `quality_index.ts:270` and imported by `signal-orchestrator.ts:62`. Only the private method inside `slippage-fee-model.ts` lost its `symbol` parameter (Langston, P8 ruling 16:39Z).

## OBJ-6d agent-hook probe — REGISTERED AND REMOVED INSIDE ONE BATCH, NEVER AT A GRADED REF (2026-09-02, B-MEASURE-GATE leg 2; logged on Langston's Step-4 ruling "log it anyway")

**What:** a `type: "agent"` hook on `PostToolUse` (matcher `Bash`, `if: "Bash(echo AGENT-HOOK-PROBE*)"`, timeout 45 s) in `.claude/settings.local.json`, live for ~25 minutes on CC-A's clone only. **Never committed, never pushed** — so it is not reviewable as a diff, and this entry exists precisely because its absence from every ref would otherwise read as "never happened" (#453).
**What it measured (scope `B_MEASURE_GATE_LEG2_SCOPE.md` [r7], the authoritative record):** an agent hook DOES fire on `PostToolUse` (undocumented); its `reason` reaches the turn as a non-fatal *"hook blocking error"*; it receives `tool_response`; it can Read, Grep and run Bash but the Write tool is denied (a `>>` redirect was denied too); **the `if` argument gate did NOT hold** — it fired on a non-matching command and ran its full probe, so it was running on every Bash call with the agent's own judgment as the only recursion bound, which failed once in three; a subagent's Bash calls re-enter `PostToolUse`.
**Why removed:** the gate finding — an ungated agent per Bash call is a cost and a recursion surface. Removed the same minute the finding landed.
**Blast radius:** none beyond CC-A's own session (the file was local and unpushed; no other clone ever held it). **Restore path:** none needed; the design inputs carry into `B-CLAIM-REDERIVE` (#981).

## `probe-warn-delivery.mjs` — UNREGISTERED AND DELETED 2026-09-02 (B-MEASURE-GATE leg 2 Step-4 BLOCKER-1, Langston; deletion pulled forward from Step 10 by the hook self-test)

**What:** the OBJ-4 delivery-channel instrument (`.claude/hooks/probe-warn-delivery.mjs`, six arms: three stderr, three JSON). Its purpose — measuring which hook output channels reach the model — is discharged (scope [r7]: `additionalContext` delivers non-blocking; stderr only on a blocking exit). **It was the one file in the set that could BLOCK** (`exit 2` and `permissionDecision:'deny'` arms) and its sentinel match was a raw substring test with no mention-elision, so a crew post or a log entry QUOTING a sentinel would have tripped it — the use-vs-mention class, in the file that can block.
**Disposition (rule 18 (a), on the spot):** registration removed and the file deleted in the same Step-4 r2/r3 pair; archive copy at `1-system-manual/_archive/deleted-code/probe-warn-delivery.mjs.removed` (git history is authoritative). **Why not Step 10 as first written:** `hook-selftest.mjs` flagged the unregistered file as *present but NOT REGISTERED* — the July-probe class it was built to catch — so leaving it was the lingering rule 18 forbids, caught by the batch's own instrument. **Blast radius:** no caller (it was registered only in `settings.local.json`, now removed; `git grep` shows no other reference outside archives and this log). Its sink `~/.claude/probe-warn-delivery.jsonl` is left intentionally — it holds the r1-r8 delivery-channel rows the scope cites. **Other clones still carry it registered until their next session start refreshes `.claude/*` from origin** — that is `B-HOOK-ESTATE-VERSION` (CC-C), not this entry.

## `PAYLOAD_DIR` (token-watch) — DELETED 2026-08-28 (Kyle asked; it never had a writer)

**WHAT:** the storage constant `PAYLOAD_DIR = f"{ROOT}/payload"` (`token-watch/config.py`), its entry in `store.ensure_dirs()`, and its entry in `tier.TIERED_SOURCES`. `PAYLOAD_HOT_DAYS` was **renamed to `BULKY_HOT_DAYS`, not deleted** — it governs the tiering loop for every source, so a name tied to one store would have read as if the surviving store had no stated retention.

⛔ **WHY: IT HAD ZERO WRITERS IN ITS ENTIRE HISTORY.** It was an empty directory that `ensure_dirs()` created and the daily tiering job walked, finding nothing, every day.

★ **KYLE'S PREMISE WAS WRONG AND HIS CONCLUSION WAS RIGHT — recorded because the distinction is the useful part.** He asked whether it was *"a leftover of the build we were setting up outside the staging server."* It was not: `PAYLOAD_DIR` is host-independent and predates the Helsinki-vs-staging question entirely. **It was never a host artefact — it was a scope line that was never implemented.** `B_TOKEN_WATCH_SCOPE.md:61` declares *"birth payload + follow-up series (bulky) → 1 day → daily `.jsonl.gz` → warm → cold"*, and the store was created for that role and then never wired to anything.

⇒ **RULE 24 OUTCOME (3) — legacy that no longer fits intent.** Its declared role (bulky birth payload, 1-day retention) is now genuinely performed by `provenance/raw/` — built 2026-08-28 for a security reason, at the same 1-day retention. Two names for one job, one of them empty.

**BLAST-RADIUS VERIFICATION — before cutting:**
- **§9.5(a) census, every hop:** WRITERS **zero** · READERS **zero** · MUTATORS **zero** · DELETERS `tier.tier_payloads` (walked it) · SCHEDULERS the daily `token-watch-tier.timer` (walked it).
- ⛔ **PRESENCE-EVIDENCE FOR THE ABSENCE (rule 22), and my first instrument was DEAF:** a grep for write-shaped lines mentioning the constant returned **0 for `BIRTHS_DIR` and `OBSERVATIONS_DIR` too**, which are certainly written — writes go through `_append(birth_path(...))`, so the directory constant never appears on the write line. **The discriminating instrument is the path-builder census:** every written store has one (`birth_path`, `due_path`, `tombstone_path`, `observation_path`, `state_path`); **`payload_path` has never existed**, so nothing could construct a path into it.
- **`git log -S PAYLOAD_DIR -- token-watch/`:** 3 commits; the constant only ever appeared in config, `ensure_dirs`, tier and tests. **No writer was ever added and then removed.**
- **Fresh-context reviewer, claim-only mode**, asked *"what other states of the world are consistent with these objects?"* — enumerated and checked 13 routes a writer could take that a naive grep would miss (helper/path-builder, variable base, string literal, relative path + `WorkingDirectory`, env redirection, `subprocess`/shell redirect, dynamic access, test fixture in production, systemd unit, off-repo cron/tmpfiles/logrotate on the live box, deployed-vs-repo drift by `md5sum`, symlink/bind-mount, and a since-removed writer). No writer found by any route. ⚠️ **It also correctly refused to treat the empty directory on staging as evidence** — every other store is empty too, since nothing has been recorded yet, so that observation has no discriminating power. **The code analysis carries this; the directory listing does not.**
- **221 checks / 8 suites green after removal**, including a new block asserting the constant is gone and that nothing tiers a `payload` source.

⚠️ **WHAT WAS DELIBERATELY KEPT: the per-source cold-name PREFIX**, though only one source now remains. Stores name files by date, so a second source would collide and silently overwrite. Removing the prefix would make the NEXT addition unsafe by default, and this batch is itself the evidence that additions happen and get missed. `test_tiering` block 4 now asserts it against an **injected** second source, so the guarantee stays tested with one real store configured.

⛔ **LEFT INTENTIONALLY, AND IT IS AN OPEN SCOPE QUESTION, NOT AN OVERSIGHT — RULE 24 OUTCOME (2):** the scope line above also covers the **follow-up series**. `record_observation` persists **extracted fields only**; the raw provider responses from follow-up calls are parsed and discarded, and no store retains them. **That is unchanged by this deletion** — `PAYLOAD_DIR` never held them either. Whether they should be retained is a decision for Kyle (it trades ~3.4 GB over 90 days against the ability to rebuild observations if the parser proves wrong), and it is recorded as a question rather than answered here.

**ARCHIVE:** no file was removed — the deletion is four lines across three modules. Git history is the archive; `git log -S PAYLOAD_DIR -- token-watch/` reaches it.
**RESTORE PATH:** re-add the constant to `config.py` and the entry to `TIERED_SOURCES`. ⛔ **Do not, without also adding a writer** — restoring it as-is recreates an empty directory with a daily job walking it.

## `guard-whole-fs-scan.mjs` + its two test files — DELETED 2026-08-28 (Langston ruling; lived 4 hours)

**WHAT:** a PreToolUse hook meant to block whole-filesystem scans, because a wedged Google Drive mount on Helsinki makes them hang unkillably. Shipped 2026-08-28 under `#755`, rewritten three times, deleted the same day.

⛔⛔ **WHY IT WAS DELETED — Langston's three reasons, in his order of weight:**
1. **IT BOUND NO ACTOR AT THE HAZARD.** The mount is on Helsinki; a CC session reaches it only over ssh; **Langston, who runs ON that box, does not load this repo's settings.** ★ **The enforcement point and the blast radius do not intersect.** ⇒ *"That isn't partial coverage, it's ZERO COVERAGE WEARING A LABEL — and a label is worse than nothing, because it stops the next reader looking."*
2. ★★ **SHELL IS NOT A REGULAR LANGUAGE, SO THE INSTRUMENT CANNOT CONVERGE.** `$( )`, aliases, `bash -c`, `xargs`, heredocs, variable expansion. **Every tightening traded a false negative for a false positive.** ⇒ *"That's not three bugs, it's ONE PROPERTY OF THE INSTRUMENT, observed three times. v3→v4→v5 pulling against each other is the DIAGNOSIS, not a sign you were close."*
3. ⛔ **THE RESIDUAL WAS DISQUALIFYING ON ITS OWN.** It blocked prose describing itself — **proven live, when the command adding the comment documenting that limitation was refused by the running hook.** ⇒ *"A control that cannot be DESCRIBED IN THE PRESENCE OF ITSELF cannot be audited by anyone, including its author."*

**BLAST RADIUS:** zero. Three files removed (`→` git history), one `PreToolUse` entry unwired from `.claude/settings.local.json`; the other three guards untouched and verified still wired. **No state was written by it and no reader depended on it** — it only ever exited 0 or 2.
**THE RULE SURVIVES, HONESTLY LABELLED:** `CONDUCT.md` §11 now says *"THIS IS A RULE, NOT A GUARD — nothing checks this."*
**RESTORE PATH:** `git log --diff-filter=D -- .claude/hooks/guard-whole-fs-scan.mjs`. ⛔ **Do not restore it. The replacement is `B-GDRIVE-UNMOUNT` — removing the hazard, not matching commands against it.**

## 2026-08-21 — B-BALANCE-TRUTH Step E (#618): two orphaned metric helpers in `active-portfolio-manager.ts`

**What:** `private calculateSharpeRatio(trades)` and `private calculateProfitFactor(trades)` deleted from `server/services/active-portfolio-manager.ts`. Archived to `1-system-manual/_archive/deleted-code/active-portfolio-manager-metric-helpers-2026-08-21.ts.removed`.

**Why:** orphaned by this batch's own change, not by age. Their sole caller was `getPortfolioMetrics` at `:466`, which converted off the 1,000-row capped read onto `storage.getPortfolioMetricComponents()` — SQL sums the components, and **the helpers' branch logic was MOVED to that call site verbatim rather than dropped** (profit factor `Infinity` on gains-with-no-losses but `0` on neither; Sharpe `0` on zero dispersion). Rule 18(a): deleted on the spot rather than left stubbed, because a private method with no callers is precisely the dead path that accidentally re-enters later.

**BLAST-RADIUS VERIFICATION — before cutting:**
- **Zero `this.`-qualified callers remaining** in the class (`grep -c "this\.<name>("` → 0 for both). ★ **Searched `this.`-qualified explicitly**, which is the correction forced by Langston's #734 blocker the same day: a caller census that misses self-calls licenses a false absence.
- **Zero references anywhere** in `server/`, `client/`, `shared/`. **Zero test callers** (`server/tests/`, `server/__tests__/`).
- ⚠️ **`strategy-analytics.ts` carries methods of the SAME NAMES at `:140`/`:143` — a DIFFERENT class with its own implementations, untouched and unaffected.** Recorded because a future grep on either name will return them, and a matching name is not a matching thing.
- **`calculateMaxDrawdown` was NOT deleted** — it retains one caller at `:525`, inside `checkPortfolioHealth`, which Langston ruled HOLDS out of this batch (rides `#734`).
- **§9.5(a-ii) deletion-time state-write census: EMPTY BY CONSTRUCTION.** Both are pure functions taking an array and returning a number — they wrote no instance field, flag, cache, module-level var or DB column, so there is no surviving reader of state they used to write. **Stated explicitly rather than skipped: the census is the check that caller-tracing cannot substitute for, and "pure function" is the answer to it, not an excuse to omit it.**
- **tsc 384 = baseline exactly**, before and after.

**Left intentionally:** nothing. The three-helper set is now one helper with one live caller.

---

## 2026-07-23 — B-REPO-RELOCATE: the `C:\dev` test bench and the Google Drive working repo

**What:** two working copies retired together, both on Kyle's laptop.
1. **`C:\dev\DawnTraderV3`** — the throwaway test bench. Renamed to `C:\dev\RETIRED-DELETE-ME-DawnTraderV3` pending Kyle's own final delete (see the honest note below).
2. **`G:\My Drive\Dawn Trader\DT_Clone_Repo\DawnTraderV3`** — the former source-of-truth working repo. NOT deleted; **neutralized**: its `origin` push URL is set to `DISABLED://this-folder-is-RETIRED-see-CLAUDE.md-7.1`, and a `__RETIRED_DO_NOT_USE_THIS_FOLDER.md` marker sits at its root naming each session's replacement clone.

**Why:** superseded by one independent clone per session on local NTFS (`CLAUDE.md` §7.1, rewritten and landed at `e54c5ff7b`). The bench existed **solely** because `tsc`/`vitest` could not run on the Drive mount; every clone now runs them directly, so its only reason to exist is gone. The Drive repo is retired because **a git repository on a cloud-sync mount is unsafe by construction** — git's own FAQ, and measured here: a bare repo pushed to `G:` reported SUCCESS holding 2.7 MB with no pack file at all. Same root cause as #542 and #567.

**★ KYLE'S REASONING, and it is the point of the neutralization rather than mere deprecation (2026-07-23):** *"I'm worried that those will get utilized if they're left where they are... The second someone accidentally goes looking for it, they will realize that they can't write to either of those."* A folder that still works will be used by habit. So the control is that a push from either **fails at git**, not at somebody's memory.

**BLAST-RADIUS VERIFICATION — what was checked before anything was touched:**
- **Six stashes in the bench, 2026-06-06 → 2026-07-17**, largest ~1,900 insertions across 60 files. Policy says the bench only ever held *copies*, so these are almost certainly already-landed — **and "almost certainly" is not a basis for destroying data.** A blob comparison against today's origin is **not** a valid test either: those files have moved on in the months since, so "differs from origin" proves nothing either way. All six exported as patches (`git stash show -p --binary`, base commit in each header).
- **One never-committed file**, `server/scripts/b-xstock-freshness-monitor.ts` (~20 KB), present in the bench and the Drive repo and **absent at origin** — verified, not assumed. Archived alongside the stashes, then **claimed by CC-A and landed properly at `c65813bcd`** (#441).
- **Archive:** `root@204.168.141.77:/root/backups/dev-bench-stashes-2026-07-23/` — 7 files, **sha256 verified identical on both ends**.
- **The Drive repo's last local commit `57706ed60`** holds a blob byte-identical (`795fc1b06cd7`) to the one now at `origin/migration/aws-supabase`. **Nothing unique remains in it.**
- **Langston's file access was the ordering constraint and was fixed FIRST.** He had no clone and read the repo through `/mnt/gdrive`; retiring the Drive folder before building `/home/langston/DawnTraderV3` would have cut off his ability to review. Built, verified by him at the ref, and kept at the graded ref by a 5-minute cron.

**⚠️ HONEST NOTE — the bench is renamed, NOT yet deleted.** `rm -rf` was refused by Claude Code's own catastrophic-pattern guard, and I did not route around a safety block on a destructive action with a different tool. A first rename attempt **also** failed at the OS level (`Access denied`) while a control rename in the same parent succeeded — a live handle, released once the other two sessions moved to their own clones, at which point the rename succeeded. Final deletion is Kyle's click. Everything inside is archived and verified, so nothing is at risk either way.

**Left intentionally:** the Drive folder itself, until the sessions that still have it as their launch directory are restarted — a session's working directory is fixed at launch and cannot be changed mid-session.

---

## 2026-07-22 — B-RTB-REFRESH-CONSOLIDATE OBJ-1 (#532): Mechanism A, the duplicate RTB refresh scheduler

**What:** the per-signal, Central-Clock-driven RTB refresh path on `server/core/rtb/ready_to_buy_service.ts` —
`executePerSignalRefresh` · `refreshSingleSignal` · `startRefreshCycle` · `stopRefreshCycle` · the
`centralClock.subscribe('RTB_${mode}')` subscription · the `clockTickHandlers` and `refreshIntervals` fields ·
the `RTB_REFRESH_INTERVAL_SECONDS = 30` constant · the orphaned `executeRefreshCycle` (zero callers, swept per §15) ·
`isRefreshCycleRunning`. Starters removed at `active-execution-engine.ts` (start + both stop sites) and
`trading-bootstrap.ts`.

**Why:** two independent schedulers ran over ONE ready-to-buy queue for ~7 months, double-processing every queued
signal into the SQE (audit: `RTB_REFRESH_AUDIT_2026-07-18.md`). **PROVENANCE (CLAUDE.md rule 24.a — this is what
made it a removal rather than a redesign):** the bucketed `RTBRefreshService` was introduced at **`7a029f390`
(2025-12-23)** explicitly *"decoupling it from the FX5 scan loop"*, followed by `7b31e8665` (load balancing),
`5aee5c0f9` (adaptive pool sizing), `3ebb1f3e2` (bucket filtering). **The single-path ~30s refresh was under strain
and could not keep up; the longer refresh gap between cycles was WEIGHED AND ACCEPTED when the switch was made**
(Kyle, 2026-07-22). `bridge/canonical/DawnTrader_System_Architecture_Execution_Flow.md:125-127,195` documents
**ONE** RTB refresh — the bucketed one. **Mechanism A was never meant to coexist; it simply never got unplugged.**

**Blast-radius verification:** A's data semantics were extracted VERBATIM into the shared `acquireRefreshedInputs`
at `b514fbc73` BEFORE this cut, so the survivor already ran identical logic — nothing was lost but the duplicate
scheduler. Every cut boundary was asserted in-script before deletion. Internal chain closed (`:670 → :734 → :1018`);
`refreshSingleSignal` had exactly one caller. `tcl_watchdog.ts` has its OWN fully-wired `clockTickHandlers` map — a
different class, correctly untouched (noted so a future grep does not confuse them). Langston independently
re-derived all three asks at the ref and confirmed **zero live code references** to any removed symbol.
**Liveness proof:** `rtbRefreshService.start()` is called unconditionally at boot (`server/index.ts:348`), NOT via
the engine lifecycle that started A — so removing A's starters cannot stop refreshing.

**PRESERVED deliberately:** `reEvaluateQueue` — operator-triggered via `routes.ts`, never part of Mechanism A.

**Archive:** `1-system-manual/_archive/deleted-code/ready_to_buy_service.mechanism-a.ts.removed` (non-compilable;
git history is authoritative). **Commits:** `d2306518e` (the retirement) + `373d73612` (stale canonical-claim fix
at `server/index.ts:1436-1439`, caught by Langston at Step-4). CI 4-green; deployed 2026-07-22.

**Post-deploy proof:** ZERO `[A3.R9.3][RTB_REFRESH][TICK]` lines after the restart (timestamp-filtered count = 0),
while `[RTBRefresh][CYCLE_COMPLETE]` continues rotating buckets. Refresh staleness across all 101 queued signals
moved from **5–20s** (both mechanisms) to **min 11s / p50 73s / max 77s**, converging on the 120s macro design.

---

## 2026-07-18 — P19-B8.10 (OBJ-2): the Phase-8 Ready-tab metrics stack — `ExecutionMetricsPanel` + the SLAL audit layer (service + endpoints)

**Why:** Kyle 2026-07-18 — the tables below the Ready-to-Buy table ("RTB execution metrics", "Signal Lifecycle Audit") are Phase-8.8.3/8.8.4 relics from the November-2025 era, superseded by the Filter Diagnostics tabs; "those tables look to be useless to me now, so you can remove all of them." Rule-18 full purge: screen AND machinery — a write-only audit layer whose sole reader was the deleted panel is lingering legacy.

**What was removed:**
1. `client/src/components/trading/execution-metrics.tsx` (648 lines — `ExecutionMetricsPanel` + the never-mounted `ExecutionMetricsCompact`), unmounted from both `paper-trading.tsx` and `live-trading.tsx` Ready tabs.
2. `server/core/audit/signal_lifecycle_audit.ts` (603 lines — the Phase 8.8.4-A SLAL service) + its two routes endpoints (`GET /api/diagnostics/signal-lifecycle`, `POST /api/diagnostics/signal-lifecycle/reset`, tombstone comment left at the splice) + ~15 write-only `record*` telemetry call sites across signal-orchestrator (recordGeneration/recordSizing×2/recordRejection), ready_to_buy_service (recordQueued/recordPromoted), active-execution-engine (recordExecution×2), and trade-safety (recordValidation×2 + the `mapCodeToSLALReason` helper).

**Load-bearing exception (relocated, NOT deleted):** `generateSignalId` — it MINTS the active-path signalId (a stored-data format: rtb_signals.signal_id, position metadata `originalSignalId`, closed-trade joins). Moved VERBATIM to `server/utils/signal-id.ts` BEFORE the service delete, format pinned by `server/tests/unit/signal-id-format.test.ts`.

**Blast-radius verification (PROVEN safe):** repo-wide grep post-purge → zero `signalLifecycleAudit`/`signal_lifecycle_audit` references outside the archive + the relocation-note comment; panel importers were exactly the two mode pages (swapped in-batch); `/api/diagnostics/rtb-metrics` + rtb-metrics-service KEPT (reorg-B3 EV-reject telemetry, consumers independent of the panel); SLAL was memory-backed — no DB tables touched. `tsc`-baseline clean; vitest green (pre-existing env failures proven at clean HEAD).

**Archive:** `_archive/deleted-code/execution-metrics.P19-B8.10.tsx.removed` + `_archive/deleted-code/signal_lifecycle_audit.P19-B8.10.ts.removed`. Commit: (this batch's push).

---

## 2026-07-18 — P19-B8.10 (OBJ-5c): the dead legacy RTB ranker pair — `getTopSignal` + `checkForPromotion`

**Why:** the Directive-11.0E-era promotion ranker: `getTopSignal` ordered the queue by `metadata.rankingScore ?? finalScore` (the RETIRED metric as a silent fallback — the exact leak that made every open-position "Rank" cell show finalScore) + the `FINAL_SCORE_GAP_OVERRIDE` rule; `checkForPromotion` was its only caller and itself had ZERO callers repo-wide — the engine promotes exclusively via `getRankedSignals` (the B7.1 R-multiple ranker, `active-execution-engine.ts:2114`). **2026-06-18 dead-ranker coupling RESOLVED (Langston's June park, discharged not overridden):** getRankedSignals/R-multiple won; rankingScore-ordering was never adopted; the Phase-25 prestudy verdict was delete.

**Blast-radius verification (PROVEN safe):** repo-wide grep (non-test, non-archive) → `checkForPromotion` zero callers; `getTopSignal` exactly one caller = `checkForPromotion` (deleted as a unit — Langston Step-2 precision note). The `ranking-weights.js` import (`computeRankingScore`/`normalizeNetReturn`/`FINAL_SCORE_GAP_OVERRIDE`) went fully unreferenced in the service and was dropped. Companion fence fix: the queue-enrich `rankingScore: input.rankingScore ?? finalScore` fallback removed (only reader was the deleted `getTopSignal`; the RTB display attaches its rank key at READ time via `getDisplayRankKey` — verified unaffected; shadow-pool telemetry columns go honestly null, Langston-confirmed intended). `tsc`-baseline clean.

**Archive note (Langston Step-4 finding ① on record):** the FIRST cut of the archive file over-scooped five LIVE methods (a copy-the-region artifact); regenerated programmatically from git HEAD with a leaked-live-method assertion — the archive now contains EXACTLY `getTopSignal` + `checkForPromotion` + the two removed SLAL blocks.

**Archive:** `_archive/deleted-code/p19-b8-10-dead-ranker-pair.removed`. Commit: (this batch's push).

---

## 2026-07-17 — P19-B8.7 Step-9 (#528): `active-trades-v2.tsx` (1,362 lines) — the bespoke paper Open Trades tab, superseded by the shared VTS-mirror table + adapter

**Why:** Kyle's layout-identity directive + Langston's shared-component ruling (B): the paper Open Trades tab now mounts the SHARED `vts-open-trades-table.tsx` through the pure `paper-trade-adapter.ts`, with the paper shell (IntegrityBanner, count header, mutations, WS refresh) preserved verbatim in the NEW `paper-open-trades-tab.tsx`. The bespoke file is retired per rule 18. **The rule-23 FIX-ON-FIND on record (Langston-required verbatim quote):** this file's WS price-overlay recomputed P/L client-side on every tick using hardcoded constants — `const FEE_PERCENT = 0.0010; // 0.10%` and `const SLIPPAGE_PERCENT = 0.0015; // 0.15%` (`:1125-1126`, commented "same as backend", which they were NOT — fees are DB-governed per-mode/per-class) — so displayed net P/L between server refreshes was computed on fantasy friction. The recompute was DELETED (not constant-patched) in the rewire: server-authoritative numbers + 3s-throttled WS invalidation.

**Blast-radius verification (PROVEN safe):** both mount sites (`paper-trading.tsx`, `live-trading.tsx`) swapped to `PaperOpenTradesTab` in the same batch; repo-wide grep for `active-trades-v2|ActiveTradesV2` post-swap → ZERO importers. Nothing survives unaccounted: shell → `paper-open-trades-tab.tsx` (IntegrityBanner moved verbatim); table markup → the shared components (all columns preserved or Kyle-ruled removed); the B8.9 venue-quiet cell edits OLD Claude briefly carried here were reverted by him pre-push (b28cf7074) — the behavior lives in the shared table via the portable `venue-quiet-price-cell.tsx` + the server's `priceVenueQuiet` (the recorded carry obligation, discharged). `tsc`-baseline clean post-removal.

**Deletion sequencing note:** delete deliberately deferred ~½ day after the mounts were swapped — OLD Claude had in-flight B8.9 edits inside the file (wrench protocol); trigger = his b28cf7074 push (which reverted those edits), per the #528 rider.

**Archive:** `1-system-manual/_archive/deleted-code/active-trades-v2.P19-B8.7-Step9.tsx.removed`. Commit: (this batch's push).

---

## 2026-07-08 — B-STORAGE-HARDEN Wave C (OBJ-2): `b70-retention-sweep.ts` — the DROP-only B70 analytics retention sweep

**Why:** the B70 analytics tables (`signal_eval_archive`, `pair_scan_archive`, `exit_decision_archive`, `macro_feed_archive`, `signal_eval_provenance`) were DROP-only at 90 days via this standalone cron script — it deleted whole monthly partitions with NO warm/cold tiering, violating Kyle's 2026-05-06 "we don't ever drop data" directive (RUNNING_ISSUES #430 V1, an oversight — B70 shipped 2 days before the never-drop/tiered-storage system). Wave C routes these 5 tables through the SAME proven B75 export→warm→cold move-not-delete path (added to `b75-retention-sweep.ts`'s partitioned-archive inventory + per-table `data_lifecycle.<table>.hot_retention_days=90`). With tiering owning them, the DROP-only sweep is retired per rule 18 (a paused/commented DROP script is a re-entry hazard the next person greps and misreads).

**Blast-radius verification (PROVEN safe):** repo-wide grep for `b70-retention-sweep` → only doc files, ZERO in-app `import`/`require` (standalone cron script). ONE cron reference: the root-crontab line, already PAUSED/commented in Wave A — removed at deploy. No systemd timer unit. Its config constant `b70_postgres_retention_days` was read by this script AND `archive-config.ts:98` (→ `retentionDays`), which the Drift Dashboard aggregator (`drift-dashboard-aggregator.ts:836`) surfaces as a display value — so `archive-config.retentionDays` + the constant are KEPT (now INFORMATIONAL-only, drop-driver gone; comment added at the read site). `tsc`-baseline clean post-removal.

| Item | Location (pre-removal) | What it was / why removed |
|---|---|---|
| `b70-retention-sweep.ts` (whole file) | `server/scripts/b70-retention-sweep.ts` | DROP-only monthly-partition sweep for the 5 B70 analytics tables (`DROP TABLE IF EXISTS` per partition >90d, no archive). Superseded by the B75 move-not-delete tiering (b75-retention-sweep B70_TABLES inventory). Cron `#0 2 * * *` (paused Wave A) removed. |

**Left intentionally (survivors — DO NOT confuse):** `b70-create-monthly-partitions.ts` (create ≠ drop — the tables still need forward partitions; STAYS scheduled); `archive-config.retentionDays` + the `b70_postgres_retention_days` DB row (now display-only, live Drift Dashboard consumer — see the comment at `archive-config.ts` read site).

**Archive:** `1-system-manual/_archive/deleted-code/b70-retention-sweep.ts.removed`. Commit: (Wave C push).

---

## 2026-07-07 — P19-B8.3b: the mislabeled `scanDiag.destinationCount` + its dead `totalDestinationCount` rollup (a serialized-but-unrendered scan-diagnostic field)

**Why:** the per-cycle `destinationCount` on the fx5-scanner `ScanDiagnostics` object was set UNCONDITIONALLY to `taggedVtsSurvivors.length` even when `destination === 'active_pool'` — a MISLABEL. It was serialized to the crypto FD client (via `getLastScanDiagnostics()` in `/api/vts/filter-diagnostics`) and typed at `vts-shared.tsx:154`, but the panel NEVER read it (transported-but-unrendered — the displayed "VTS Destination" numbers come from other survivor fields). Its rolling-aggregate sibling `totalDestinationCount` had ZERO readers anywhere. Retired per rule 18 (no lingering mislabel that a future consumer-add could read against a gone field). **This is a RESPONSE-SHAPE narrowing** (safe — proven no reader) of the `/api/vts/filter-diagnostics` `lastScan`/`rolling24h` payloads. Commit `9e91245ab`.

| Item | Location (pre-removal) | What it was / why removed |
|---|---|---|
| `ScanDiagnostics.destinationCount` (per-cycle) | `fx5-scanner.ts` (type :217, init :1475, assign `= taggedVtsSurvivors.length` :1671, trace :1545) + client mirror `vts-shared.tsx:154` + trace `vts-runner.ts:4191` | Mislabeled (VTS survivor count even on active_pool); serialized-but-unrendered. Blast-radius PROVEN: two qualified greps (`scanDiag\.destinationCount`, `\btotalDestinationCount\b`) return ZERO code refs repo-wide; tsc-baseline OK (a surviving typed reader would fail). Trace logs kept, retired token dropped (`→ ${scanDiag.destination}`). |
| `totalDestinationCount` rollup (24h aggregate) | `fx5-scanner.ts` (type :333, init :362, accumulator `aggDestinationCount` :394/:447, return :469) | Dead rollup — ZERO readers anywhere (the client `rolling24h` type never even declared it). |

**Left intentionally (survivor — DO NOT confuse):** the FD-RESPONSE top-level `destinationCount` at `routes.ts:7809/:7853`, computed `(familyFanOutSum ?? 0) + (patternFanOut ?? 0)` — a DIFFERENT field (the displayed number), correctly untouched. Naming-collision flagged by Langston at Step-2 and carved out explicitly.

Archive: git history is authoritative (this is a field-retirement within live files, not a whole-file removal — no `.removed` archive needed; the diff at `9e91245ab` is the record).

---

## 2026-07-05 — P19-B8.2: balance-policy legacy set (ghost defaults' dead siblings + a dead parallel open path + a live-data ghost row + an orphaned schema-copy)

**Why:** the B8.2 balance-policy batch (rule 18 on-the-spot dispositions surfaced by the pre-audit + Langston Step-2 conditions). Every code deletion grep-proven zero-caller + tsc-clean; the two DATA deletions carry full pre-delete values for auditability. Archive copies: `1-system-manual/_archive/deleted-code/*.20260705-P19B8.2.removed`.

| Item | Location (pre-removal) | What it was / why removed |
|---|---|---|
| confirm-balance NO-OP endpoint | `server/routes.ts` (~:11227, "[41D]") | Disabled since Phase 41D — logged + returned success unconditionally regardless of the posted balance. Replaced by the read-only Kraken-mirror confirm (`GET /api/active-engine/mirror-balance` + the rebuilt SimulationStartupModal). Client callers (paper-trading-controls retry path, ConfirmBalanceModal) removed with it. |
| `ConfirmBalanceModal` | `client/src/components/trading/confirm-balance-modal.tsx` | Posted to the NO-OP endpoint above; zero users after the controls rebuild (grep-proven; a stale top-bar comment re-pointed). |
| `storage.getGuardrails` + `getGuardrailsLegacy` | `server/storage.ts` (:729/:737) + the `IStorage` lines | The legacy-guardrails READ accessors: `getGuardrails` was an unconditional-throw deprecation stub; `getGuardrailsLegacy` a debug read. BOTH grep-proven ZERO-caller (every apparent caller is a same-NAMED symbol that already reads guardrails_v2 — see "left intentionally"). Langston independently confirmed zero-caller pre-push. |
| `compare_guardrails` legacy read (RE-POINTED, not deleted) | `server/services/reasoning-orchestrator.ts:~500` | The reasoning-task diagnostic read of the legacy dollar `guardrails` table → re-pointed at `guardrailsV2` (keeps the diagnostic functional; unblocks B6.10's clean table drop). |
| `trade-executor.ts` (whole file, 313 lines) | `server/services/trade-executor.ts` | A DEAD parallel trade-open path writing closed_trades + active_open_positions — ZERO callers repo-wide (which is why B7.2b's fee-mode stamps and B8.2's ratio stamps never touched it; a silent divergence trap had anything ever revived it). Found during the ratio-stamp coverage sweep. |
| Ghost paper portfolio row (DATA) | `public.portfolio_state` | The $25,000 scenario leftover: id `ef9526aa-ef11-4e55-a995-fdd8011bf83c`, mode paper, global_context_id `b8c1599a-8917-4048-9898-84b96bf0cea1`, created 2025-12-05, last touched 2025-12-30. The wrong-row-pickup hazard beside Kyle's genuine $878 row. Deleted by the B8.2 migration with an explicit `WHERE mode+context_key+amount` predicate; full values preserved in the migration §4 comment for paper-reversibility. |
| Orphaned legacy schema-copy (DATA+DDL) | `dawntrader_v2.portfolio_state` (4 stale rows) | An abandoned schema-copy unreachable by the app (search_path = public). Repo-wide grep: ZERO code references (single hit = a chat-archive filename); no search_path overrides anywhere in `server/`. Dropped by the B8.2 migration §5. |
| Ghost balance defaults + literals | `shared/schema.ts` (:1170 `"1000.00"`, :1829 `"10000"`), `server/routes.ts` (:11293 `800`, :5408 `10000`, :12274 `'1000'`), client `800`s, `active-portfolio-manager.ts` (:536/:671 hardcoded `$10,000` DENOMINATORS) | The seven enumerated invented-balance literals PLUS two the sweeps missed: hardcoded $10k denominators in the exposure%/drawdown% health math (understated exposure ~11× at a real $878 balance against the heat ceilings). All replaced by the Kraken-mirror flow / real-balance reads / honest refusals — never a substituted default. |

**Left intentionally (so a later grep doesn't read as a missed sweep):** `storage.upsertGuardrails` (throwing stub) + its TWO live callers (`routes.ts:1440`, `intent-executor.ts:418`) — retire together with the legacy `guardrails` table in **B6.10** (RUNNING_ISSUES **#436**); the same-named NON-storage symbols `config-update-service.ts:176 getGuardrails` and `state-awareness.ts:253 getGuardrails` — both already read guardrails_v2 ([9.7] comments), NOT the deleted accessor; the legacy `guardrails` table itself + schema export (B6.10).

## 2026-07-03 — P19-B-RENAME Wave-1: dead paper-era components (Kyle rulings + Langston-reconciled M5 verdict)

**Why:** #413 — the paper→active naming cleanup's deletion wave (rule 18: nothing lingers). Every item verified dead by consumer-walk + tsc + grep-to-zero (only deliberate tombstone comments remain). Archive copies: `1-system-manual/_archive/deleted-code/*.removed` (git history is the authoritative archive).

| Item | Location (pre-removal) | What it was / why dead |
|---|---|---|
| M5 validation harness engine | `server/services/paper_validation_engine.ts` | The 8.8.4-M5 controlled-validation session engine. Imported ONLY by the two dead route files below; its latency recording fired only inside its own `startValidationSession` fetch loop, which nothing in production ever starts. Langston initially split (keep-engine vs full-set) — reconciled FULL SET on the trace: no live consumer exists. |
| M5 validation routes | `server/routes/paper_validation.ts` | `/api/validation/*` — zero consumers (client/scripts/tests). |
| M5 pricing routes | `server/routes/pricing.ts` | `/api/pricing/latency` + `/cache-info` + `/status` — zero consumers, and served CONSTANT-ZERO latency (no session ever recorded). The original OPEN-3 "extract the rolling-latency tracker" was REVERSED at implementation depth (§9.2 delta, Langston-concurred ×3): there was nothing live to extract. Real feed-latency telemetry, if wanted, gets built fed from the real price path. |
| Both M5 mounts | `server/routes.ts` (~:21866-21874) | The `/api/validation` + `/api/pricing` registrations. |
| Guard-blocked CLI chain | `server/paper-trading-start.ts`, `server/paper-trading-stop.ts`, `server/services/paper-48hr-simulation.ts`, `scripts/test-phase-6-5-setup.ts` | Pre-modern CLI trading start/stop + 48hr sim + its setup script; guard-blocked, only intra-chain importers. The 48hr file was the sole non-live importer of paper-portfolio-manager. |
| `PAPER_TRADING_USER_ID` env | read only by the CLI chain | userId-coupled legacy (rule-18 theme); dies with its readers. |
| Client scan diagnostic | `client/src/components/goals/paper-sim-diagnostic.tsx` | Zero importers incl. lazy/App.tsx (CC-A verified, CC-B conceded). The SERVER sibling stays (live; renames in Wave 2). |
| Root strays | `test-guardrails-paper.ts`, `after-click-paper.png` | Untethered root-level test file + screenshot. |
| Walter tables + methods + client legs | `paper_daily_briefs` + `paper_ai_reports` tables (DROP migration `2026-07-03-p19-b-rename-w1-drop-walter-tables.sql`); storage interface+impl methods (`createPaperDailyBrief`/`updatePaperDailyBrief`/`getPaperDailyBrief(s)`/`finalizePaperDailyBrief`/`createPaperAIReport`/`getPaperAIReports`); schema decls/relations/insert-schemas/types; routes `/api/paper/briefs(/today)`; client paper branches (DailyBriefCard, portfolio-overview, ai-insights) | **Kyle ruling 2026-07-03:** Walter-era (the early OpenAI-via-API embed that never worked). Both tables live-verified EMPTY; the create/update methods had ZERO callers — read-only routes served an empty table forever. Daily reports return later rebuilt on our own ML (POST_AUDIT_ROADMAP note). userId-coupled legacy. |
| `PaperExecutionServiceLegacy` tombstone | `server/services/mode-registry.ts:7-14` | Phase-8.8.3-B9 runtime guard against a legacy service that no longer exists anywhere (the global was never set by anything). |

**Left intentionally (so a later grep doesn't read as a missed sweep):** the tombstone comments at the former mount/route/method/query sites referencing the deleted names; `server/services/paper-metrics.ts` + `/api/paper/metrics*` (OPEN-2 — rides the `paper_trades` retirement follow-up batch, liveness proven).

## 2026-07-01 — In-queue maker "make-then-take" resting-order machinery (P19-B7.2b / wrong-stage)

**Removed:** the B7.2 OBJ-4 in-RTBQ maker-pending / convert-safety lifecycle — the code that tried to WORK a resting maker order while a signal sat in the ready-to-buy queue. **Wrong stage** (Kyle model clarification 2026-07-01): a queued signal carries a maker/taker **DECISION only** and works NO order; the maker order is placed only at **PROMOTION** (Kraken in live; simulated for paper+VTS), so its resting/fill/timeout/convert lifecycle belongs post-promotion, not in the queue.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `markMakerPending()` method | `server/core/rtb/ready_to_buy_service.ts` | Marked a queued signal maker-pending + stamped `maker_posted_at`/`maker_limit_price`/`maker_budget_expires_at` — as if a resting order existed in-queue. |
| `processMakerPending()` method | `server/core/rtb/ready_to_buy_service.ts` | The per-refresh in-queue maker-order lifecycle driver (budget-expiry → convert-to-taker-or-drop) — the "make-then-take" ladder, run at the wrong stage. |
| `refreshSingleSignal` maker-pending branch | `server/core/rtb/ready_to_buy_service.ts` | Top-of-refresh `if ((signal as any).makerPending === true) { … }` early-branch that ran the in-queue lifecycle instead of the normal reconfirm. |
| `getRankedSignals` mutual-exclusion filter | `server/core/rtb/ready_to_buy_service.ts` | The filter that excluded maker-pending rows from ranking — needed only because in-queue signals were (wrongly) holding orders. Removed: every queued signal now ranks on its `chosen_net_ev` decision, uniformly. |
| Promotion-loop maker-POST branch | `server/services/paper-execution-engine.ts` | The promotion path that called `markMakerPending` to post an in-queue maker order. Replaced by a comment noting the maker order is placed AT promotion (paper+VTS sim = B7.2c; live Kraken resting order = Phase-21). |
| 4 `rtb_signals` columns | `shared/schema.ts` + DROP migration `2026-07-01-p19-b7-2b-fee-mode-columns.sql` | `maker_pending`, `maker_posted_at`, `maker_limit_price`, `maker_budget_expires_at` — the in-queue lifecycle state. Never populated in prod (active trading OFF since Phase 8), so the DROP is clean. |

**Why removed:** CLAUDE.md §5 rule 18 (never leave lingering legacy) + the wrong-stage correction. Leaving the in-queue lifecycle stubbed would risk a dead path re-entering the live system when Phase-19 flips active trading ON, and would contradict the locked model (RTBQ = decision only). Delete-on-the-spot (§15(a)), full workflow.

**Blast-radius verification (certainty-before-cutting — Langston Step-4 gate #2):**
- **Zero remaining references to `processMakerPending` / `markMakerPending`** anywhere in `server/` + `client/` (repo-wide grep — only doc/comment mentions of the removal survive).
- **Zero remaining readers of the 4 columns:** no `select *` reader, no ORM field (the drizzle column definitions were removed from `schema.ts` — comment-only marker remains), no view/materialized read, no `makerPending`/`makerPostedAt`/`makerLimitPrice`/`makerBudgetExpiresAt` field access. "Never populated" justifies the drop; "never referenced" is what makes it safe.
- **`tsc --noEmit` clean** after the type-field removal + the mutual-exclusion branch came out of `getRankedSignals` (bench-verified).
- **Migration is forward-only** with an HONEST down-migration: the rollback `…-rollback.sql` re-adds the 4 columns as nullable/default (recreate-as-nullable) — the data was never populated so no value is lost either direction.
- **Left intentionally:** the maker/taker DECISION service (`decideMakerTaker`, `maker-taker-decision.ts`) and the `chosen_entry_mode`/`chosen_net_ev`/`taker_net_ev`/`maker_net_ev_adjusted` snapshot columns STAY — they are the correct in-queue artifact (decision only). Only the resting-order MACHINERY was wrong-stage.

**Interim-constraint note (Langston Step-4 intent gate):** with the in-queue maker machinery gone, a `decideMakerTaker`→**maker** verdict has its execution path built in the **very next sub-batch B7.2c** (the post-promotion pending maker-fill simulation for paper + VTS), which lands BEFORE active trading is switched ON (P19-B8). Live Kraken resting-order = Phase-21. So there is no window where active trading is ON with a maker verdict the executor cannot honor.

**Archive copy:** none as whole-file (the host files `ready_to_buy_service.ts` / `paper-execution-engine.ts` / `schema.ts` remain in the live tree); git history is the authoritative archive for the removed blocks.
**Removal commit:** _(recorded at P19-B7.2b close)_
**Reviewed by:** Langston Step-4 diff review — _pending_ (the delete-on-the-spot disposition was pre-agreed in the B7.2b design round, 2026-07-01).

## 2026-06-29 — Stranded legacy guardrails-tab UI (P19-B6.8 / #302)

**Removed:** the old pre-v2 guardrails tab component and its orphaned copy-to-live modal.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `guardrails-tab.tsx` (`GuardrailsTab`) | `client/src/components/goals/guardrails-tab.tsx` | The OLD guardrails UI (pre-`guardrails_v2` era). Read/wrote the DEPRECATED `/api/guardrails` (GET→v2 but **PUT→`upsertGuardrails` which THROWS** `[9.7] deprecated`) + the GLOBAL `/api/settings` (which now allow-lists ONLY `timezone`, rejecting risk fields). **Imported in `goals-engine.tsx` but NEVER RENDERED** — the live guardrails tab mounts only `<CoreFourGuardrails/>` (the v2 component). So every guardrail save it offered was a dead/throwing path with zero user impact. Stranded-dead, superseded by the landed v2 migration. |
| `copy-to-live-modal.tsx` (`CopyToLiveModal`) | `client/src/components/goals/copy-to-live-modal.tsx` | The paper→live guardrail-copy modal, imported ONLY by `guardrails-tab.tsx` (grep-confirmed sole importer) — orphaned the moment GuardrailsTab is removed. |

**Why removed:** CLAUDE.md §5 rule 18 (never leave lingering legacy). Surfaced during the P19-B6.8 verification that the live guardrails tab (`CoreFourGuardrails` → `/api/guardrails-v2`, per-mode) already works, making GuardrailsTab a confusing dead duplicate. **Blast-radius (certainty-before-cutting, Langston Step-1):** GuardrailsTab's only reference was the one `goals-engine.tsx:2` import (no conditional/feature-flag render swap); copy-to-live-modal's only importer was GuardrailsTab; tsc-trace after removal = zero dangling references (grep-confirmed across client/ + server/). Stranded-dead, NOT an unfinished intended-replacement (CoreFourGuardrails uses the newest [9.7] `/api/guardrails-v2` and IS the rendered forward UI).

**Archive copy:** `1-system-manual/_archive/deleted-code/guardrails-tab.tsx.removed` + `copy-to-live-modal.tsx.removed` (git history authoritative).
**Removal commit:** (this batch P19-B6.8).
**Reviewed by:** Langston Step-1 consensus (stranded-dead accepted) + Step-4 diff review (pending).
**NOTE — NOT removed here (separate dated home P19-B6.10):** the old `guardrails` TABLE + `PUT /api/guardrails` + `upsertGuardrails` throw-stub stay until their live server callers migrate to v2 (`reasoning-orchestrator.ts:500` reads the old table directly; `intent-executor.ts:418` calls the throwing upsert) — cross-blast-radius (§15(b)), scheduled P19-B6.10.

## 2026-06-26 — Vestigial secondary market-data WebSocket subsystem (P19-B6.7 / #301)

**Removed:** the "Directive 8.9.0-B Secondary WebSocket Adapter" and its coordinator wrapper.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `market-data-ws.ts` | `server/services/market-data-ws.ts` | A second Kraken WS adapter (`getMarketDataWS()` singleton), separate from the primary `kraken-websocket-adapter.ts`. Connected on construction but **never delivered a tick or completed a subscription in its entire logged history** (`MD-WS_TICK`=0, `Sub OK`=0 since Apr 3). Live-spammed `[MD-WS] Data stale` every 30s (30s heartbeat vs 2s stale threshold; tick-timestamp only bumped by pongs). |
| `market-data-coordinator.ts` | `server/services/market-data-coordinator.ts` | `getMarketDataCoordinator()` singleton wrapping the 2nd WS + a never-exercised REST-fallback bookkeeping (`usingFallback`/`dataSource`). Its `'tick'`/`cortex-update` outputs were dead-ended; only `getStatus()` was consumed. |

**Why removed:** a dead feed that every health/safety consumer mis-read as "connected/healthy" because the dead socket kept a TCP connection open. **Phase-19 landmine:** `feed-integrity-monitor` (boot-started, 5-min cron) graded this dead feed and would raise false CRITICAL `feed_health` alerts every 5 min once Phase-19 lifts dormant-mode suppression; `parity-gate` false-PASSED the Phase-21 go-live WS gate off it. CLAUDE.md §5 rule 18: delete now, do not leave lingering.

**Blast-radius verification (certainty-before-cutting):**
- **Tick-output consumers: ZERO** (`coordinator.on('tick')`/`getLatestTick`/`getDataSource`) — the only historical consumer (realtime-paper-executor) was already deleted in #300/B4b.2.
- **`subscribeToPair` callers: ZERO** — the current build never drove a subscription (so the historical "Sub Error" log volume was pre-#300 residue).
- **The 4 status-only consumers were re-pointed FIRST** at the primary `krakenWebSocketAdapter` (parity-gate, health-monitor, system-health-monitor, feed-integrity-monitor), then `tsc --noEmit` proved zero dangling references BEFORE deletion, then a repo-wide grep confirmed no remaining code reference.
- **Primary adapter ⟂ this subsystem: PROVEN** — `kraken-websocket-adapter.ts` had zero reference to it, and no price-cache / VTS / warmup / signal path touched it.
- `OrderBookSnapshot` (the one still-used export, type-only) re-homed inline into its sole consumer `slippage-fee-model.ts`.
- **Left intentionally:** nothing — the symbol-canonicalizer header comment listing `MarketDataCoordinator` was also removed.

**Archive copies:** `1-system-manual/_archive/deleted-code/market-data-ws.ts.20260626-P19B6.7.removed`, `…/market-data-coordinator.ts.20260626-P19B6.7.removed`
**Removal commit:** `d0a40fabc` (P19-B6.7 Step-3 5/N; deployed staging restart#421, CI `28266067266` all-4-green).

---

## 2026-06-13 — Legacy live-trading STUB cluster (P19-B2)

**Removed:** the pre-cleave `LiveTradingService` stub and its orphaned surface.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `live-trading-service.ts` | `server/services/live-trading-service.ts` | Phase 22.3 / Phase 41F stub. On "activate" it built a **fake placeholder object** `{ userId, mode:'live', isRunning:true }` — no Kraken, no TEC, no execution. Its own comments: *"Initialize trading engine (placeholder for now)… In production this would initialize the actual TradingEngine."* Also emitted a misleading "live trading active" broadcast off the do-nothing object (operator-integrity hazard). |
| 4 legacy routes | `server/routes.ts` `/live-trading/{start,stop,status,approve}` | Orphaned HTTP endpoints wiring to the stub. **No client/server caller** (verified). |
| Dead approval branch | `server/routes.ts` `if (approval.action === 'start_live_trading')` | Imported the stub's `activateLiveTrading`. The `start_live_trading` approval action is **never emitted anywhere** in the live tree (verified — appears only as a permission-type string and in an old context doc). |
| Test-harness scenario | `server/services/auto_test_harness.ts` | `createLiveTradingScenario()` + its registration + the `./live-trading-service` imports. Exercised the stub only. |

**Why removed:** legacy userId-coupled stub predating the June-10 three-way (VTS/paper/live) cleave; contradicts the mode-based architecture; carried an active false-"live-ON" broadcast bug. Kyle directive 2026-06-13: delete now, do not leave lingering.

**Blast-radius verification (certainty-before-cutting):**
- The **modern** live-start path (the Phase-21-gated engine start, `routes.ts` 409 `LIVE_ENGINE_PHASE21_GATED`) does **NOT** use this file — it is untouched.
- The client UI "Confirm & Start Live Trading" button (`top-bar.tsx` → `useTrading().startTrading({type:'live'})`) routes to the **modern gated path**, NOT the legacy `/live-trading/*` routes — UI unaffected.
- `start_live_trading` approval action has **no emitter** in the live tree — the approval branch was dead.
- `auto_test_harness` keeps its other scenarios (paper-sim start/stop, heartbeat); only the live-trading scenario was removed.
- **Left intentionally (forward-looking Phase-21 permission taxonomy — NOT dead executable code; do not mistake for a missed sweep when grepping `start_live_trading`):** `client/src/hooks/useUserRole.ts` permission-type strings (`start_live_trading`/`stop_live_trading`); `shared/schema.ts:181` (`"startLiveTrading": true` default-permission flag); `server/config/permissions.ts:202` (`'start_live_trading': 'trade_live'` permission→capability mapping — Langston Step-4 catch). All three are the permission MODEL Phase-21 live will use, independent of which file implements live.

**Archive copy:** `1-system-manual/_archive/deleted-code/live-trading-service.ts.20260613-P19B2.removed`
**Removal commit:** _(recorded at P19-B2 close)_
**Reviewed by:** Langston (Step-4 diff review) — _pending_

---

## 2026-06-15 — Hardcoded `enabledStrategies` allowlist + orchestrator Set machinery (P19-B4a C5)

**Removed:** the hardcoded strategy allowlist and all of its now-orphaned in-class machinery, replaced by the DB-resolved per-asset-class gate.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| Two 9-element inline literals | `server/services/trading-engine.ts:57-67` + `server/services/paper-portfolio-manager.ts:194-204` | The `enabledStrategies: ['vwap_pullback', … 'dhma']` config arrays passed into `new SignalOrchestrator({…})` at both live constructor sites. Hardcoded which strategies the orchestrator ran — static, not per-asset-class. |
| Config field | `server/services/signal-orchestrator.ts` `SignalOrchestratorConfig.enabledStrategies?: string[]` | Optional config knob the two literals fed. |
| The Set + 17-element default | `server/services/signal-orchestrator.ts` `private readonly enabledStrategies: Set<string>` field + its constructor construction (`new Set(config.enabledStrategies || [ …17 strategies… ])`) | The in-memory allowlist. The 17-element default (the "Directive 12.3.2 all canonical strategies" literal) is gone with it. |
| Dead public methods | `server/services/signal-orchestrator.ts` `isStrategyEnabled(strategyId)` + `getEnabledStrategies()` | Read-only accessors over the Set. **Zero external callers** (sweep-verified). |
| Log / stat sites | `server/services/signal-orchestrator.ts` `start()` banner + telemetry (`this.enabledStrategies.size`); `[8.8.3-B][SELECTION]` log (`Array.from(this.enabledStrategies)`); `strategiesRun += this.enabledStrategies.size`; Site E (`new Set([...this.enabledStrategies].filter(s => regimeStrategies.has(s)))`) | All consumers of the Set. Re-sourced: log/telemetry/stat counters → `Object.keys(STRATEGY_DISPLAY_NAMES)` (canonical universe); Site E → `new Set(regimeStrategies)` (the regime allowlist is the per-symbol selector; the DB gate is now the per-class authority). |

**Why removed:** the hardcoded allowlist was a static, asset-class-blind override that contradicted the per-asset-class-config default (CLAUDE.md §5 rule 15). It is replaced by `isStrategyEnabledForAssetClass` (`strategy_gates` DB) at the `buildSizedSignalForStrategy` chokepoint — the single per-class authority, reachable by BOTH pipes (crypto via `evaluateSymbol`, xStock via `dispatchExternalSignal`) because the stamped asset class lives there. Leaving the literals alongside the new gate would mean two competing authorities; leaving the orphaned Set/methods would be a lingering-legacy stub. Kyle directive 2026-06-13 (rule 18): delete now, do not leave lingering.

**Design decision (approved):** `isStrategyEnabledForAssetClass` stays DEFAULT-OPEN (returns `true` when no `strategy_gates` row matches). "Fail-hard" is satisfied by deleting the hardcoded list (the DB resolver becomes the sole authority and already throws on cold cache via `b72-warmup` prefetch). An explicit crypto allowlist seed is out of C5 scope (it would black out all crypto until a seed migration; crypto_spot has no rows today and stays default-open).

**Blast-radius verification (certainty-before-cutting):**
- **2 live constructor sites** (`trading-engine.ts` + `paper-portfolio-manager.ts`) — both edited; the field is optional, so removing it compiles.
- **0 external callers** of the removed public methods `isStrategyEnabled` / `getEnabledStrategies` (`server/`-wide sweep: only the orchestrator's own former definitions).
- The gate reads the 9-wide `StrategyType` (`'range_trading'`) but the DB rows + `STRATEGY_DISPLAY_NAMES` use the canonical `'range_trade'`; a one-entry reverse-alias (`range_trading → range_trade`) bridges this at the gate (mirror of the C2 forward-alias). `normalizeStrategy()` does NOT bridge it (silent default-open), hence the explicit alias.
- **⚠️ Left intentionally / FLAGGED (NOT a missed sweep):** the `/reb-2-12F/strategy-health` admin diagnostic (`server/routes.ts:10617-10630`) does NOT call the removed methods — it reads `signal-orchestrator.ts` **as source text** and regex-matches the `enabledStrategies = new Set([…])` literal and `this.enabledStrategies.has('dhma')` block. Removing that source machinery breaks the diagnostic's `orchestratorStrategies`/`dhmaWired` outputs (it will report empty + `dhmaWired=false`). This is a source-text coupling, outside the 4 files this chunk edits, and was surfaced to Langston for a follow-up home (re-point the diagnostic at `STRATEGY_DISPLAY_NAMES` / the regime map, or retire it). It does not affect the runtime signal pipeline.

**Archive copy:** none — this is inline literals + in-class machinery (not whole files), so there is no `.removed` archive file; git history is the authoritative archive (per this log's preamble).
**Removal commit:** _(recorded at C5 close)_
**Reviewed by:** Langston (Step-4 diff review) — _pending_

---

## 2026-06-15 — Vestigial paper-sim busy-flag / operation-lock mechanism (P19-B4b D5)

**Removed:** the `globalPaperSimBusyFlag` + `globalPaperSimOperationLock` start/stop concurrency mechanism and all of its now-dead supporting code, surfaced while isolating the S1 portfolio-manager cluster per-mode.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| Two `declare global` vars | `paper-sim-service.ts:248-249` | `var globalPaperSimOperationLock: Promise<void> \| null` + `var globalPaperSimBusyFlag: boolean`. |
| Two module timestamps | `paper-sim-service.ts:36-37` (+ 2 threshold consts `:38-39`) | `busyFlagSetAt` / `operationLockSetAt` (and `BUSY_FLAG_STALE_THRESHOLD_MS` / `OPERATION_LOCK_STALE_THRESHOLD_MS`) — only ever set to `null`. |
| `clearStaleBusyFlag` flag/lock branches | `paper-sim-service.ts:42-61` | The stale-flag and stale-lock auto-clear branches. The function's orphaned-manager cleanup was KEPT here — ⚠️ **CORRECTED 2026-10-06 (B-ENGINE-HEARTBEAT-DEAD-PATHS, Langston): it did no work — `clearStaleBusyFlag` had ZERO call sites, and it cleared without stopping. Deleted; see that entry.** |
| `resetPaperSimService` lock clear | `paper-sim-service.ts:1126-1129` | `if (global.globalPaperSimOperationLock) { … = null }`. |
| Route catch/finally clears | `routes.ts` paper-sim start (init-guard `:5745-5746`, catch `:11236`, finally busy-flag `:11238-11242`) + stop catch (`:11266`) | Five `(global as any).globalPaperSim{OperationLock,BusyFlag} = null/false` dead writes. |
| Reset-service clears | `paper-session-reset.ts:296-297` | `(global as any).globalPaperSimOperationLock = null; …BusyFlag = false`. |

**Why removed:** the entire mechanism is **vestigial** — superseded by `paperOperationQueue` (Phase 41F: "use operation queue instead of busy flag and operation lock"). It is provably dead, not just unused: `globalPaperSimBusyFlag` is **never set `true`** anywhere; `globalPaperSimOperationLock` is **never assigned a Promise** anywhere; `busyFlagSetAt`/`operationLockSetAt` are **only ever set to `null`** — so `clearStaleBusyFlag`'s guards (`if (flag && setAt)`) are unreachable. Leaving dead split-brain-shaped globals while the batch's whole purpose is to isolate per-mode state would be exactly the lingering-legacy hazard rule 18 forbids; mode-keying dead state would be a NO-PATCHES violation (maintaining dead code).

**Blast-radius verification (certainty-before-cutting, #297 discipline):**
- Repo-wide grep for `globalPaperSimBusyFlag` / `globalPaperSimOperationLock` / `busyFlagSetAt` / `operationLockSetAt` enumerated **every** reference — all are either the removed declarations or dead null/false clears; **zero truthy acquisition** anywhere.
- The live start/stop concurrency control is `paperOperationQueue.enqueue(...)` (`paper-sim-service.ts:439`) — untouched.
- tsc baseline gate after removal: **no regressions** (the typed `global.globalPaperSim*` references that would have errored on the removed `declare global` were all removed; the remaining `(global as any)` casts were also removed).
- vitest 1945/1945 after removal.

**Archive copy:** none — inline machinery (not a whole file); git history is the authoritative archive.
**Removal commit:** _(recorded at D5 close)_
**Reviewed by:** Langston (Step-4 diff review) — _pending_

---

## P19-B4b.1 (2026-06-16) — the RTH liquid-fill-window FILL gate + the flat paper slippage constant

**Batch:** P19-B4b.1 (paper fill fidelity). **Removal commit:** `b74526dc3`. **Reviewed by:** Langston Step-4 APPROVE.

| Removed | Location | What |
|---|---|---|
| RTH liquid-fill-window FILL gate block | `xstock_spot/active-dispatch.ts` (the `if (!isXstockLiquidFillWindowET(...))` skip + `_outOfSessionSkips` counter + the `getXstockActiveDispatchStats` field + the `isXstockLiquidFillWindowET` import) | The time-of-day proxy that gated active xStock fills to US RTH. Retired as a FILL gate (#295) — replaced by the 24/5 book-depth-sufficiency gate at the engine open seam. |
| Flat slippage on the active fill seam | `paper-execution-engine.ts` (the `SLIPPAGE_PERCENT` field + the `CANONICAL_SLIPPAGE` import) + `order-placer.ts` (the `slippagePercent` constructor arg + the flat `intendedPrice ± slippage%` math) | The flat 0.05% paper slippage. Replaced by the honest depth-walk (`execution/depth-walk.ts`). |

**Why removed:** #295 — the RTH clock was a proxy for "is the book deep enough", wrong in both directions (blocked fillable off-hours books, passed thin RTH books); B4b.1 measures depth directly. The flat slippage is superseded by the real book-walk (no magic % on the active seam — Langston Q-A / C-Q5).

**★ RETAINED (verify-before-cut correction — NOT removed):** `isXstockLiquidFillWindowET` (the predicate) + its two `module_constants xstock_fill_safety.liquid_fill_window_*` keys are KEPT — the grep sweep caught that `equity-spot-archiver.ts:316` (the silent-stall watchdog) still uses them to select its RTH-vs-off-RTH reconnect threshold (a feed-cadence use, NOT a fill-quality use). Deleting them would have regressed the watchdog. Only the FILL-gate use was removed. Confirmed in staging: 2 `liquid_fill_window_*` keys live in the DB post-deploy.

**★ LEFT INTENTIONALLY — scheduled for deletion with #300 / P19-B4b.2 (rule-18; do NOT read these as a missed sweep):**
- `slippage-fee-model.ts:91-125 calculatePriceImpact` — the proven book-walk math B4b.1 PORTED into the fresh deterministic `depth-walk.ts` helper; the original is now reachable only from dead-on-active-path code (it stays as the golden-test reference until #300 deletes its dead callers).
- `realtime-paper-executor.ts` — dead on the active path (referenced only by a diagnostic endpoint).
- `pre-execution-validator.ts` — dead on the active path; its removal coordinates with the #297 investigation (its only non-diagnostic caller is #297's `intent-executor`).
- the SECOND, dormant WS `book` connection `market-data-ws.ts` → `market-data-coordinator.getLatestOrderBook` — a duplicate of the active adapter's book, feeding only the dead executor + diagnostics.

**Blast-radius verification:** repo-wide grep (`server/` only) for the retired symbols → the only remaining `isXstockLiquidFillWindowET` consumer is the watchdog (`equity-spot-archiver.ts`) + tests; no remaining `SLIPPAGE_PERCENT`/`CANONICAL_SLIPPAGE` on the active fill seam (a separate legacy manual-close route in `routes.ts:12200` keeps its own flat slippage — out of B4b.1 scope, noted). tsc baseline no-regression (404<494); vitest 1979.

**Archive copy:** none — inline blocks; git history (`b74526dc3`) is the authoritative archive.

---

## P19-B4b.2 (2026-06-16) — dead paper-fill machinery sweep (#300)

**Batch:** P19-B4b.2. **Removal commit:** `977f3be08`. **CI:** `27598725568` all-4-green. **Deployed:** restart#394, root HTTP200, `/api/execution/metrics` → 404. **Reviewed by:** Langston Step-1/2/4 APPROVE; Step-8 _pending_.

| Removed | Location | What |
|---|---|---|
| `realtime-paper-executor.ts` (WHOLE FILE, −255) | `server/services/realtime-paper-executor.ts` | The Phase-8-era real-time paper executor. `executeTrade()` had **0 callers**; `recordPaperTrade()` was never finished (*"just log - will integrate with storage in next step"*). Only live surface was `getStatus()` — a pass-through wrapper over mdCoordinator/executionTiming/rateControl. |
| `GET /api/execution/metrics` | `server/routes.ts` | Dead diagnostic endpoint backed by the executor's `getStatus()`. **0 client consumers** (the UI's `ExecutionMetricsPanel` reads a different surface); already returned a stale `killSwitch: undefined`. The adjacent `/api/execution/timing/export` (reads `executionTiming` directly) was KEPT. |
| order-book read sub-path | `server/services/market-data-coordinator.ts` | `latestOrderBooks` map + the `wsClient.on('orderbook')` handler (its re-`emit('orderbook')` had **0 listeners**) + `getLatestOrderBook()` (its **only caller** was the deleted executor). |
| dead `'orderbook'` emission | `server/services/market-data-ws.ts` | the `snapshot` construction + `this.emit('orderbook', snapshot)` in the `book`-channel handler. |

**Consumer reroute (NOT a removal):** `system-health-monitor.getExecutionMetrics()` — swapped `realtimePaperExecutor.getStatus()` for direct reads of `getMarketDataCoordinator().getStatus()` + `rateControl.getStatus('private')` + `executionTiming.getMetrics(10)`. **Value-identical** (Langston-verified line-by-line): the executor's `getStatus()` was already a pass-through over exactly these three singletons; the `try/catch` + `'N/A'` defaults are untouched.

**Why removed:** rule-18 — never leave legacy lingering; a dead paper-fill path could accidentally re-enter the live system once paper trading turns on. #300 named home.

**Blast-radius verification (certainty-before-cutting):**
- `executeTrade()` 0 callers (the two `.executeTrade(` grep hits are `trading-engine`'s own method + a different `engine` object). **0 test imports** of the file/endpoint/accessor (`grep server/tests` + `**/*.test.ts` → 0 — Langston diff-guard #3).
- ⚠️ **Framing correction vs the original #300 plan:** the "dup 2nd WS book path" is NOT a clean module cut — `market-data-coordinator` + `market-data-ws` are LIVE shared infra (imported by `feed-integrity-monitor`, `health-monitor`, `parity-gate`). Only the order-book SUB-PATH was dead. The `book` SUBSCRIPTION + the midpoint-`'tick'` emission are LIVE (load-bearing for the live tick stream) and were KEPT (Langston diff-guard #1: `market-data-ws.ts` `lastTickTimestamp` line preserved between the two removal targets).
- tsc baseline no-regression; vitest 1979/1979.

**Left intentionally (NOT a missed sweep — do not re-grep as dead):**
- `slippage-fee-model.ts:91-125 calculatePriceImpact` — KEPT as the `depth-walk.ts` golden-test reference; its parent module is still imported by `pre-execution-validator` (#297) + `routes.ts`.
- `pre-execution-validator.ts` — LEFT pending the #297 investigation (its only non-diagnostic caller is #297's `intent-executor`).
- the whole `MarketDataCoordinator`/`MarketDataWebSocket` subsystem — likely vestigial (zero `subscribeToPair` callers) but its removal is a SEPARATE liveness-then-remove audit → homed **#301**.
- `OrderBookSnapshot` interface export (`market-data-ws`) — KEPT (`slippage-fee-model` type-imports it).

**Archive copy:** `1-system-manual/_archive/deleted-code/realtime-paper-executor.ts.removed`.
**Reviewed by:** Langston Step-1/2/4 APPROVE; Step-8 _pending_.

---

## P19-B6 (2026-06-16) — orphaned `paper-metrics.ts::calculate24hPL()` method

| Removed | File | Detail |
|---|---|---|
| `calculate24hPL()` method | `server/services/paper-metrics.ts` (was lines ~122-166) | A rolling-24h P/L calculator on `PaperMetricsService`. **ZERO live callers** (re-verified: `grep -rE "\.calculate24hPL\(" server/ client/ shared/` → 0; the only hits are old training-data backups under `.claude/worktrees/`). An orphaned remnant of the deleted Phase-8 `risk-manager.ts::calculate24hPL`. |

**Why removed:** rule-18 / §15 — never leave two sources of truth. P19-B6 RESTORES the authoritative rolling-24h loss evaluator at `server/services/daily-loss-budget.ts` (re-homing the deleted Phase-8 `risk-manager.ts::checkKillSwitch` + `calculate24hPL`); this orphan was a stale duplicate that would have been a second, divergent 24h-P&L computation. Deleted in the same batch that establishes the authoritative one.

**Blast-radius verification (certainty-before-cutting):** `.calculate24hPL(` call-site count across `server/`/`client/`/`shared/` = **0**. The method was self-contained (used `storage.getAllPaperTrades` + `this.getPortfolioMetrics`); no other method referenced it. tsc baseline no-regression (bench).

**Archive:** git history (single-method removal within a still-live file — no `.removed` file). Commit: P19-B6 Step-3 service chunk.
**Reviewed by:** Langston Step-4 _pending_.

---

## 2026-06-17 — Dead RTB capacity-block insertion path (P19-B6.5b)

**Removed:** the unused `queueSignal` RTB variant + its input type + the orphaned `storage.insertRtbSignal`.

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `queueSignal()` | `server/core/rtb/ready_to_buy_service.ts` (was ~line 1202, ~90 lines) | The "capacity-block" RTB insertion variant. Wrote via `storage.upsertRtbSignal`. **Distinct from the LIVE admission path** `queueSQESignal` (the only path the orchestrator calls). Also **class-blind** — built `InsertRtbSignal` with no `assetClass`, so reviving it would re-introduce the exact pre-stamp-at-source bug. |
| `RTBSignalInput` interface | `server/core/rtb/ready_to_buy_service.ts` (was ~line 71) | The input type used **only** by `queueSignal`. |
| `insertRtbSignal()` | `server/storage.ts` IStorage decl (~645) + impl (~4005) | Plain insert (no upsert). **Zero callers at all** — `queueSignal` itself used `upsertRtbSignal`, not this. |
| 2 test-mock stubs | `b79-0n-rtb-fsm-isolation.test.ts`, `b79-0n-rtb-isolation.test.ts` | `insertRtbSignal: vi.fn(...)` stubs that mocked the storage method but never called it. Removed with the impl (both test files still pass — 9 tests). |

**Why removed:** rule 18 (never leave legacy lingering) + Langston Q4 delete-on-the-spot ruling (P19-B6.5b Step-2). A class-blind RTB insertion variant lingering is precisely the accidental-re-entry risk rule 18 targets; B6.5b's #320 work hardens the per-class gate, so a parallel un-gated insertion path is exactly what must not survive.

**Blast-radius verification (certainty-before-cutting):** repo-wide grep `server/ client/ shared/ scripts/`: `queueSignal` (excluding the `queueSQESignal` substring) = **definition + 1 doc-comment only, ZERO callers**; `insertRtbSignal` = interface decl + impl + 2 test-mock stubs (no callers). tsc baseline = no regression (bench). Affected isolation tests re-run green (19 tests across the 2 isolation files + the 2 new B6.5b files). Langston Step-4 diff review pending.

**Left intentionally (NOT dead — do not read as a missed sweep):** `storage.upsertRtbSignal` (the LIVE admission writer — `queueSQESignal` uses it); `queueSQESignal` (the live SQE-qualified admission chokepoint, now carrying the B6.5b #320 defense-in-depth guard).

**Archive copy:** `1-system-manual/_archive/deleted-code/p19-b6-5b-rtb-deadcode.removed`
**Removal commit:** _(recorded at P19-B6.5b Step-4/push)_
**Reviewed by:** Langston Step-4 _pending_.

---

## 2026-06-17 — Redundant pattern double-emission loop + fabricated `pattern_*` strategy + leftover `cwqi` column (P19-B6.5c)

**Removed (three items, the two crypto signal→RTB breaks the B6.5b dry-run surfaced):**

| Item | Location (pre-removal) | What it was |
|---|---|---|
| Site-2 pattern emission loop | `server/services/signal-orchestrator.ts` (the `// Convert pattern signals to trade signals and add to queue` `for (const patternSig of patternSignals)` block in `evaluateMarket`, ~L2054-2088) | A second emitter that, for every detected BUY pattern, built a raw signal labeled with the invalid `pattern_*` strategy and **sized it under a hardcoded `'breakout'`** while the label said pattern. Redundant double-emission. |
| `strategy` field on `patternToTradeSignal` | `server/services/pattern-recognizer.ts` (`patternToTradeSignal` return type + `strategy: \`pattern_${pattern.pattern.toLowerCase()}\``) | The origin of the `pattern_abcd / pattern_pinbar / …` values — non-canonical strings outside the `strategy_type` enum. Patterns are TRIGGERS, not strategies, so the recognizer should never have asserted one. Function now returns geometry/confidence only. |
| `rtb_signals.cwqi` column (staging DB) | `rtb_signals` table on staging | A `numeric NOT NULL`-no-default column the code removed long ago (not in `shared/schema.ts`; documented removed in `server/legacy/metrics_archive.ts`). The Drizzle insert no longer sent it → NOT-NULL violation on every row (16,930 dry-run drops, ALL strategies). Dropped via migration `2026-06-17-p19-b6-5c-drop-rtb-cwqi.sql`. |

**Why removed:** the two breaks blocked 100% of crypto signals from reaching the ready-to-buy queue (the B6.5b dry-run proved the front half healthy; ZERO reached RTB). The `pattern_*` value also poisoned `paper_sim_trades.strategy_name` + `trades.strategy` downstream — so the fix is at the source (the recognizer stops asserting a strategy; the orchestrator resolves the CANONICAL consuming strategy via `resolvePatternConsumingStrategy`, exact-match-or-drop). The site-2 loop was redundant: the `activeStrategies` dispatch above it already evaluates every pattern-consuming strategy (morning_star / inside_bar_reversal / support_bounce / pivot_shift / reverse_impulse / defensive_hedge / adaptive_flow / volatility_edge) via `detect*()` fed the matching pattern by `buildPatternInputForStrategy` (B57 routing); the pattern-pool path (site 1) now emits canonically. Canonicalizing the duplicate instead of removing it would double-count (Langston D4).

**Blast-radius verification (certainty-before-cutting):**
- **cwqi (DB-level dependency check, live staging):** no views, no CHECK/FK constraints, no triggers, no generated columns/defaults reference cwqi. The only dependent object — index `rtb_signals_cwqi_idx` — is auto-dropped with the column. Table had 0 rows. Code-side, cwqi appears only in `legacy/metrics_archive.ts` (archival) + tests asserting its removal. Migration uses `DROP COLUMN IF EXISTS` (idempotent); rollback re-adds nullable (documented asymmetry — the original NOT-NULL-no-default was itself the bug).
- **`patternToTradeSignal.strategy` consumers (repo-wide):** the two orchestrator sites (site 1 now uses the resolver; site 2 removed) + `b79-0n-pattern-detect-byte-identity.test.ts` (two `.strategy` assertions updated to geometry-only). VTS + xStock eval-cycle do NOT call `patternToTradeSignal` (they use `selectContextAwareStrategy` directly) — unaffected.
- **Site-2 loop removal:** the `activeStrategies` dispatch (same function, lines ~1689-2040) provides full coverage of pattern-consuming strategies. RTB dedup key is `(mode, symbol, strategy)` (`storage.ts` `upsertRtbSignal` on-conflict) so any pattern-path/quant-path overlap on the same canonical strategy collapses to one row — no double-count after removal.
- **`selectContextAwareStrategy` (shared with VTS/xStock):** UNTOUCHED — the exact-match logic is a strictly-additive sibling (`resolvePatternConsumingStrategy`), so the fallback contract VTS/xStock rely on is unchanged (locked by a regression test).

**Left intentionally (NOT dead):** `selectContextAwareStrategy` (shared fallback resolver, VTS/xStock); `scanPatterns` + the 6 detect functions (pattern DETECTION, unchanged); `patternToTradeSignal` itself (still the geometry converter, now strategy-free); `abcd_long` (a real QUANT strategy — distinct from the ABCD pattern that feeds `volatility_edge`).

**Archive copy:** none — inline orchestrator block + a return-field + a DB column (not whole files); git history is the authoritative archive (per this log's preamble). The cwqi migration + rollback SQL are versioned in `drizzle/migrations/`.
**Removal commit:** _(recorded at P19-B6.5c Step-4/push)_
**Reviewed by:** Langston Step-4 _pending_.

---

## P19 reorg-B2 (2026-06-20) — deprecated hardcoded ROI bounds (Kyle directive; never-leave-legacy rule 18)

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `ROI_MIN` (0.010), `ROI_MAX` (0.040), `ROI_FLEX_MULTIPLIER` (0.6), `FRICTION_SAFETY_BUFFER` (1.1), `ADAPTIVE_THRESHOLDS_CONFIG`, + the `[11.7C][Config]` boot log line | `server/config/adaptive-thresholds.ts` | The original hardcoded ROI-gate bounds + friction buffer. **DEPRECATED since B72 (2026-05-05)**, which migrated the LIVE ROI gate to `module_constants` (`expectancy_gates.roi_absolute_min/max/roi_flex_multiplier/friction_safety_buffer` + `roi_gating.min_roi`). The consts lingered as dead-but-loaded code (still logged at boot). |

**Why removed:** Kyle directive 2026-06-20 — the deprecated bounds must be completely deleted so they can never be accidentally re-wired, especially as reorg-B2 Piece B makes the bounds **per-class in the DB**. Lingering dead constants that shadow the live DB-governed values are exactly the §15 / rule-18 hazard.

**Blast-radius verification (certainty-before-cutting):** repo-wide grep — `server/config/adaptive-thresholds.ts` has **exactly ONE importer**, `server/core/calculations/expectancy.ts` (`:51-53`), importing ONLY `DEFAULT_SLIPPAGE` (kept). The deleted symbols have **ZERO importers** anywhere; their only remaining references are stale doc-comments in `expectancy.ts` (historically accurate). Confirmed by the tsc baseline gate staying GREEN after deletion (no new errors).

**Left intentionally (NOT dead):** `DEFAULT_SLIPPAGE` — still imported by `expectancy.ts`; kept as a re-export from the canonical `exchange-defaults` source.

**Archive copy:** none — a handful of const declarations (not a whole file); git history is the authoritative archive.
**Removal commit:** _(recorded at reorg-B2 Step-3/push)_
**Reviewed by:** Langston Step-4 _pending_ (Discord).

---

## B-DIAG-387 (2026-06-25) — dead xStock filter-diagnostics "reference shape" scaffolding (#387; never-leave-legacy rule 18)

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `byStrategy`, `totalEvaluated`, `totalNulls`, `totalSignals`, `totalRejected`, `totalTrades`, `byReason`, `byRegime` locals | `server/routes.ts` `/api/xstocks/filter-diagnostics` (~L7412-7417, the block self-labeled "declaration scaffolding for the existing reference shape") | Permanently-empty locals. They were only ever no-op fallbacks: `(lt?.X ?? 0) \|\| totalX`, `live[r] ?? byReason[r] ?? 0`, `lt?.map ?? byReason`. |
| `rejectedReasons: { netEvBelowFloor: byReason['net_ev_below_floor'] \|\| totalRejected }` read | same endpoint (~L7846) | **The #386 bug itself** — it read the empty `byReason` map → reported the xStock Net-EV-floor rejection count as `0` forever, which is what fooled CC-B into the retracted #386 "xStock clears EV" claim. |
| `signalRejections: { total: totalRejected, byReason, byRegime }` response field | same endpoint (~L7889) | An always-`{ total:0, byReason:{}, byRegime:{} }` field on the xStock payload. No client consumer. |
| `signalRejections` required-ness on `FilterDiagnosticsData` | `client/src/pages/machine-learning.tsx` (~L173) | Relaxed to optional (NOT deleted) — the **crypto** endpoint still emits a populated `signalRejections`; only xStock stopped. |

**Why removed:** the dead `byReason`/`totalRejected` scaffolding was the direct cause of #386 (a decision-grade dashboard counter reading 0 forever). Per rule 18 it can't be left as commented/orphaned fallbacks where it could mislead again. All consumption now sources from the live `lt`/`ec`/`live` accumulators (the real Net-EV-floor count comes from `nullReasonAggregate['net_ev_rejected']`, written at the single reject site `eval-cycle.ts:716`).

**Blast-radius verification (certainty-before-cutting):**
- **Client consumers (repo-wide grep of `client/src`):** ZERO readers of `.signalRejections` or `.byRegime` for the xStock tab (or any tab) — only the type declaration, now made optional. The real per-reason rejection data is surfaced via `vtsEvaluation` (`rejectedReasons` + `nullReasonDetail` + the per-lane detail maps), which the panel does read.
- **Crypto endpoint UNTOUCHED:** `server/routes/vts.ts` keeps its own populated `signalRejections` (from `getSkippedSignalsSummary`); this removal is scoped to the xStock endpoint only.
- **tsc baseline GREEN after removal** (no new errors above baseline) — confirms no dangling reference to the deleted locals.

**Left intentionally (NOT dead):** `signalRejections` on `FilterDiagnosticsData` (kept optional for the crypto payload shape); the crypto endpoint's `signalRejections` emission; all `lt`/`ec`/`live` accumulator fields (the live source of truth).

**Archive copy:** none — inline endpoint locals + one response field (not a whole file); git history is the authoritative archive.
**Removal commit:** `1c451f5b5`.
**Reviewed by:** Langston Step-4 APPROVED (Discord, 2026-06-25) — the dead-scaffold excision was condition (1) of his approval.

---

## 2026-07-02 — B-TELEGRAM-DECOMM (#348): the Telegram comms bridges (Helsinki)

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `langston-bridge.service` + `/usr/local/bin/langston-bridge.py` | Helsinki systemd + /usr/local/bin | Long-polled `@LangstonDTBot` getUpdates; invoked Langston's claude-cli on Telegram inbound; posted replies to Telegram; whisper voice leg. |
| `cc-comms-bridge.service` + `/usr/local/bin/cc-comms-bridge` | Helsinki systemd + /usr/local/bin | Long-polled `@CCDTCommsBot`; wrote Kyle's Telegram inbound to `/var/log/cc-bridge-inbox.jsonl`; provided CC's Telegram outbound CLI. |
| `cc-send` telegram routing leg | `/usr/local/bin/cc-send` (Helsinki) | The `COMMS_BACKEND=telegram` branch — replaced by a LOUD FATAL error naming this log (no silent dead branch). |
| Wake-watcher Telegram tail | both CC sessions' Monitor command | `cc-bridge-inbox.jsonl` dropped from the multi-tail (now 3 sources: Discord inbox, alert-invokes, wake file). |

**Why removed:** Discord has been the sole live backend since cutover #333 (2026-06-25); the bake check (#348, alert `e4bb6055`) passed 2026-07-02 with 1,492 messages / 0 errors / traffic every day / zero bridge-journal errors over the full window. Kyle green-lit the teardown the same day. Rule 18: running-but-unused services are lingering legacy (a re-enable-by-accident vector back into live comms — Langston's Step-1 call was REMOVE the unit files, not leave inert-in-place).

**Blast-radius verification:** both services `inactive` + unit files removed + `daemon-reload` + zero remaining bridge processes; Discord bridges untouched (`active`); live `cc-send` Discord post delivered + woke NEW Claude's watcher (receipt confirmed in-channel); deliberate `COMMS_BACKEND=telegram` test failed loudly then env restored. Dependencies swept: Langston persona CLAUDE.md/MEMORY (his own flag — rewritten to the Discord model), wake watchers (3-source), CLAUDE.md §6/§8, SIM Discord-fabric, shared MEMORY.

**Left intentionally (NOT dead):**
- Bot accounts + token env files (`/etc/langston/telegram-bot.env`, `/etc/langston/ccdt-bot.env`) — registered-but-unused; deleting the accounts is Kyle's call.
- `/var/log/cc-bridge-inbox.jsonl` + voice archive + `cc-voice-archive-prune.timer` — frozen history + self-emptying prune.
- The staging alert dispatcher's `pushToTelegram`/`langston-alert-handler` code + the `ALERT_DISCORD_ISOLATION=1` drop-in (which SUPPRESSES them and must stay until the code is deleted) — **#351 / B-TELEGRAM-DECOMM-2**.
- Repo `Telegram Discussion Archives/` + `_archive/TELEGRAM_COMMS_APPARATUS_ARCHIVED_2026-07-01.md` — the historical record + restore reference.

**Archive copies:** Helsinki `/root/telegram-bridges-archive-2026-07-02/` (scripts, unit files, state files, pre-decomm Langston CLAUDE.md/MEMORY) + repo `1-system-manual/_archive/deleted-code/{langston-bridge.py,cc-comms-bridge,langston-bridge.service,cc-comms-bridge.service}.removed`.
**Reviewed by:** Langston Step-1 PROCEED (Discord, 2026-07-02) with the remove-unit-files ruling + the persona-sweep and voice-disposition riders (all executed).


---

## 2026-07-02 — B-TELEGRAM-DECOMM-2 (#351 + #107): the alert dispatcher's Telegram legs

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `pushToTelegram` + `telegramSend` + `readTokenFile` + `formatAlertText` + `KYLE_DM_CHAT_ID`/`TELEGRAM_GROUP_CHAT_ID`/`TELEGRAM_BATCH_THREAD` | `scripts/system-alerts.ts` | The B-NEW-43 #135 Telegram alert push (critical→Kyle DM + topic 21; warning→topic 21). The hardcoded DM chat-id was open issue #107 — resolved by deletion. |
| `invokeLangstonForAlert` + `shellSingleQuote` | `scripts/system-alerts.ts` | The B-NEW-46 Telegram-era Langston SSH invoke (detached Helsinki wrapper + topic-21 relay). Replaced by the Discord alerts-webhook always-engage (#332). |
| `ALERT_DISCORD_ISOLATION` env gate + the staging systemd drop-in `system-alerts-dispatcher.service.d/discord-isolation.conf` | `scripts/system-alerts.ts` + staging systemd | The 2026-06-24 suppression flip that kept the Telegram legs dead-in-prod during the Discord bake — moot once the code is gone; drop-in removed AFTER the deploy (ordering: code first, so no dead-channel post window). |
| `/usr/local/bin/langston-alert-handler.sh` | Helsinki | The B-NEW-46 wrapper (claude invoke + Telegram relay) — orphaned by the invoke removal. |
| ⚠️ **`infra/helsinki/langston-alert-handler.sh` (102 lines, the SOURCE of the row above) + `infra/helsinki/deploy-langston-alert-handler.sh` (its one-command re-installer to `/usr/local/bin`)** | repo | **MISSED BY THIS SWEEP — deleted 2026-09-02 by B-ALERT-ACTOR-ALLOWLIST (#987, OBJ-7), found by a Step-2 fresh reader.** The Helsinki copy was deleted and archived, but the repo kept the source and a deployer that re-installs it in one command — a re-entry vector for a deleted component. Measured on Helsinki 2026-09-02 ~21:00 UTC (CC-B; Langston re-measured): installed copy ABSENT; invokes log 0 bytes. **Left intentionally, named as the residual re-entry vector:** two root-owned model-switch backups remain in `/usr/local/bin` — `langston-alert-handler.sh.pre-1m-20260601` (`root:root`) and `langston-alert-handler.sh.pre-4.8-backup-20260601` (**mode 750 `root:langston`, executable by Langston's user**) — referenced by nothing in the bridges or systemd (control: `langston-call` referenced from 3 files); neither session has root, so their removal is a Kyle-side ask recorded here. Archive: the handler's `.removed` already existed; the deployer added as `_archive/deleted-code/deploy-langston-alert-handler.sh.removed`. |

**Why removed:** rule 18 — the legs had been suppressed-but-present since 06-24 (a re-enable vector); Discord + the §10.5 per-turn queue pull carry 100% of alert delivery + Langston engagement (his own Step-1 confirmation: no alert class reached him only via the SSH invoke).
**Blast-radius verification:** all deleted symbols single-file with sole-callers (pre-audit greps); Langston independently verified no stray refs on staging + the `false||dc||false` behavior-parity; bench tsc-baseline no regressions + vitest 2122 passed/0 failed; live post-deploy proof: test alert `72fafa61` → "Discord alert posted", zero Telegram attempts, Langston bridge engaged.
**Left intentionally:** `/var/log/langston-alert-invokes.log` + the watcher tails of it (frozen, harmless); token env files (Kyle's bot-account call); `LANGSTON_INVOKE` env references died with the invoke.
**Archive copies:** Helsinki `/root/telegram-bridges-archive-2026-07-02/langston-alert-handler.sh` + repo `_archive/deleted-code/langston-alert-handler.sh.removed`. The in-file deletions: git history (commit `21c080208`).
**Reviewed by:** Langston Step-1 PROCEED (2 riders: info-severity parity — verified no behavior change; sole-sink WARNING text — swept) + Step-4 APPROVE-to-push (Discord, 2026-07-02).

---

## 2026-07-02 — P19-B7.2a (#330): the cost-cache's second fee resolver

| Item | Location (pre-removal) | What it was |
|---|---|---|
| `resolveCryptoTakerFee()` | `server/core/cache/cost-cache.ts:35` | A SECOND `fee_model.spot_taker_fee` resolver (taker-only, crypto_spot-hardcoded) that existed solely so the per-symbol cost-cache could store a fee — the literal #330 "two code paths to one fact." With it went the cache's fee storage entirely: `CostMetrics.fee`, the `setCostMetrics` fee default/clamp leg, `getOrSetCostMetrics`' fee seed, `getCacheStats.avgFee` (+ the observability log's fee field). |

**Why:** the fee is a per-CLASS governed fact owned by the B-4.5 single merge site (`cost-model.getFrictionForAssetClass`), not a per-symbol measurement. Storing it in the cache duplicated the resolver, silently clamped a governed value to `MAX_COST_BOUND` (the exact anti-pattern B-4.5 killed on the write path via `updateCachedCostMetrics`), and served it up to 5 min stale per symbol. Every consumer now composes the fee at READ time from the merge site (class from each site's own context).
**Blast-radius verification:** both internal callers (the `setCostMetrics` default + the `getCacheStats` empty branch) rewired to the merge site; zero external callers — tsc-proven (the shape drop makes any residual reader a compile error; baseline green) + repo-wide grep clean. The fee-bearing stats shape the 4 production stat readers consume moved to `cost-model.getCostCacheStatsWithFee` (cost-cache cannot import cost-model — circular).
**Archive:** function-level deletion — git history (`4b9d62fc9^`) is the archive; no separate `.removed` copy (in-file function, not a component file).
**Reviewed by:** Langston Step-2 CHANGE-2 (named the disposition requirement) + Step-4 APPROVE-to-push (verified the deletion + both rewires + zero remaining callers in-file).

---

## 2026-07-04 — P19-B8.1: Trading-page dissolution deletions (three-mode-page reorg)

| Item | Where | What it was |
|---|---|---|
| `client/src/pages/active-trades.tsx` | repo | The single 6-tab Trading page — dissolved into the three mode pages (Live/Paper/VTS via the ModeTradingPage shell + manifests); `/active-trades` route now redirects to `/paper-trading`. |
| `client/src/components/trading/pattern-scanning.tsx` | repo | Pattern Scanning tab (Phase 14.5 B19C debugging window for the pattern-repair era). Kyle ruling 2026-07-03: the pattern lane reports via the per-mode Filter Diagnostics + Open Trades now. Also the source of the whole-page `.toFixed` crash. |
| `GET /api/pattern-pool` route block (`server/routes.ts`) | repo | The tab's display endpoint — sole consumer was the tab (full both-directions trace in `P19_B8_1_PRE_AUDIT.md` §1). |
| `client/src/pages/filter-insights.tsx` + `/insights` route | repo | Standalone Filter Insights page (surfaced by the Step-1 architectural read). Retired with the tab — replaced by per-mode Filter Diagnostics. |
| `client/src/components/trading/filter-insights.tsx` | repo | The Filter Insights component (active-scan view). Both consumers (the tab + the standalone page) deleted together. |
| `filter-insights.tsx.changes` + `.patch` | repo | Tracked patch-application artifacts for the deleted component (historical strays). |

**Why removed:** Kyle locked design 2026-07-03 (P19-B8 design intentions + consensus addendum) — one home per view; Filter Insights superseded by per-mode/per-class Filter Diagnostics.
**KEPT (corrected delete set — pre-audit §1):** `pattern-pool-dispatch.ts` + both per-class `pattern-pool-filters.ts` + their barrel exports — consumed by the SQE (`signal_quality_evaluator.ts:35`), `active-position-sizing.ts:33`, `active-filter-pool.ts:24` (types), and the per-class state diagnostic. The original "delete the dispatcher too" plan was WRONG and caught by the conditioned re-trace.
**Also moved-not-deleted:** VTS Open/Closed trade views + both FD panels → Virtual Simulations page (ML page keeps Predictive Adjustments / Regime Archive / DBS Pair Tracking); trading toggle + paper modals → `PaperTradingControls` on the Paper page; live confirm modals left unmounted for the Phase-21 live-controls build (left-intentionally, not lingering — named future home).
**Blast-radius verification:** bench tsc-baseline no regressions + vitest 2004 passed (parity with HEAD); consumer traces in `P19_B8_1_PRE_AUDIT.md` §1/§2.
**Archive copies:** `_archive/deleted-code/*.20260704-P19B8.1.removed` (6 files); route block in git history (commit `57617c3c9`).
**Reviewed by:** Langston Step-1 APPROVED ×2 + Step-2 APPROVED (certainty-before-cutting condition discharged); Step-4 diff review pending.

---

## P19-B8.4c REV-3 (2026-07-08) — ActiveDownstreamFunnel + ActivePipelineTail (client display components)

**What:** two React display components in `client/src/components/vts/vts-filter-diagnostics-panel.tsx` — `ActivePipelineTail` (the mode's pipeline-tail card, /api/active-engine/pipeline-tail) and `ActiveDownstreamFunnel` (the per-stage downstream funnel card, /api/active-engine/diagnostics/funnel). Plus the now-doubly-dead guard `{gateDisposition === 'enforce' && modeTail && <ActivePipelineTail/>}` in the tag-path (already unreachable — the enforce path early-returns above it).

**Why:** P19-B8.4c REV-3 OBJ-8 replaced the generic Paper/Live pipeline placeholders with `DormantPipelineTables` (the dormant 3-table mirror of the VTS layout). These two components were superseded, not paused — B8.5 (the switch-on) wires `DormantPipelineTables` to live per-mode counts, NOT these components. Carrying unreferenced defs forward would be lingering dead code (§15). Langston Step-4: delete confirmed (all review passes agreed they're superseded/not-reused).

**Blast-radius verification:** grep confirmed the only render calls were (a) the enforce-block calls removed by the OBJ-8 diff and (b) the already-unreachable tag-path guard. No tests reference them. The `ActiveFunnelEnvelope` import (their only consumer) was removed. tsc-baseline clean after deletion (no dangling reference). 

**Server side (NOT deleted — intentional):** the B8.4b active-funnel WRITERS + the `/api/active-engine/diagnostics/funnel` and `/pipeline-tail` endpoints PERSIST server-side. They are now client-UNCONSUMED until B8.5 wires the dormant tables to them — this is deliberate, not an orphan. Home: B8.5 (the switch-on).

**Archive:** `1-system-manual/_archive/deleted-code/P19-B8.4c_ActivePipelineTail_ActiveDownstreamFunnel.removed.tsx`. Git history is authoritative.

---

## 2026-07-10 — Langston's stale governed-artifact copies (#455, B-GOV-INTEGRITY-0)

**Removed by:** CC-A, during the governance-integrity investigation (Kyle directive 2026-07-10).
**Why:** we spent the day diagnosing an enforcer that grades fresh commits against a **frozen rulebook** (#449, `poller.mjs:313`). Nobody audited whether the **reviewer** had the identical defect. He did — at two layers.

### (1) `/home/langston/.claude/CLAUDE.md` — the substantive one, auto-loading
- 3,943 bytes, mtime **2026-05-14 11:50** · Telegram ×3, Discord ×**0**.
- Sat beside the live `/home/langston/CLAUDE.md` (45,795 bytes, mtime 2026-07-03, Discord ×14).
- `comms-infra/discord/discord-langston-bridge.py:57` → `WORK_DIR = "/home/langston"` = the `cwd` of every `claude -p` invoke.
- **Per this repo's own `CLAUDE.md` §4** (the rule Kyle wrote on 2026-06-15 after finding this exact duplicate here), Claude Code auto-loads **BOTH** `./CLAUDE.md` **AND** `./.claude/CLAUDE.md` and **CONCATENATES** them.
- ⇒ For ~2 months every Langston invoke loaded his current Discord-era persona concatenated with a 2026-05-14 context-loader asserting **Telegram is the comms channel** and that there is **ONE "main CC" running on Kyle's laptop** — predating the Discord cutover (#333), the CC-A/CC-B split (Kyle 2026-06-12), and the `na-skip` discipline.
- **Not claimed:** that this caused the day's contradictory verdicts. It is a mechanism *fully capable* of producing them, it was present throughout, and none of the three of us checked. (Per #453, an inference is not a measurement.)

### (2) `/home/langston/inbox/b-gov/checker/GOVERNANCE_EXCEPTIONS.md` — latent, not wired
- mtime **2026-06-17**, containing **zero** of the live `na-skip` rows (no `B-TELEGRAM-DECOMM`, no `B8.4b`, no `B8.4c`).
- **Langston's correction, accepted on-record:** nothing programmatic reads it, so "live landmine" (CC-A's word) **overstated it — the correct word is *latent***: a stale rulebook that answers a `grep` wrongly and confidently.
- Replaced in place with `GOVERNANCE_EXCEPTIONS.POINTER.md` naming the single source of truth (`git show origin/migration/aws-supabase:1-system-manual/GOVERNANCE_EXCEPTIONS.md`).

**Blast-radius verification (certainty before cutting):** live `claude -p` one-off invoke on Langston's box **after** removal returned `OK` (his runtime loads these paths, so this was tested, not assumed). `find /home/langston -maxdepth 2 -name CLAUDE.md` → exactly **one** file. Mount health re-verified (an earlier `timeout 8 ls /mnt/gdrive` false-negative was a cold rclone cache; 12s succeeds — CC-A's own near-miss, reported rather than buried, and caught by the #453 rule filed ninety minutes earlier).

**Archive:** `/root/langston-stale-artifacts-archive-2026-07-10/` on Helsinki (`*.removed`, sha256 recorded at copy time). Git history is not authoritative here — these files never lived in the repo.

**Left intentionally:** staged **context** files in `/home/langston/inbox/**` (scopes, diffs, design asks). Langston is stateless per-invoke; staging context is correct and necessary. **Staging a copy of the RULEBOOK, or of his PERSONA, is the bug.** The two look identical in an `ls`.

**Rule earned (→ #453, #455):** *no governed artifact may exist as a second, unmanaged copy anywhere an agent reads* — not an inbox, not a checker worktree, not a home directory. It is read from ONE place, the graded ref, or it is a hazard. This is the human-layer form of `B-GOV-INTEGRITY-0`'s `readGoverned` chokepoint: **one doorway, one ref, one truth.**

---

## 2026-07-13 — the `predictiveConfidence×100` DI proxy bridge, BOTH lanes (#500, P19-B8.5b)

**Removed by:** CC-B, P19-B8.5b OBJ-2/OBJ-3 (Kyle directive + crew-locked rule-18 disposition 2026-07-13: delete, not a fallback).
**What:** the two inline expressions substituting `Math.min(100, Math.max(0, predictiveConfidence * 100))` for the kernel's `DI` input — `server/services/vts-runner.ts:1673` (crypto VTS lane) + `server/asset_classes/xstock_spot/eval-cycle.ts:705` (xstock lane). Not a file — a code-path removal; exactly two sites repo-wide (Langston-verified at the ref pre-cut).
**Why:** the bridge predates xStock entirely (commit `e4ce3c55f`, 2026-02-03 — a kernel-unification carry-gap patch that fed a CONFIDENCE-scaled proxy where a price-path integrity measure belongs). It made every VTS kernel evaluation consume a fabricated DI, poisoning the netEV inputs the learning data records and blocking honest replay (#500).
**Replaced with:** the REAL lane-native DI, carried not recomputed — crypto: scanner `calculateDirectionalIntegrity` (`fx5-scanner.ts:1073/:1202`) carried via `ScanBatchPair.di` → `vts-runner` `propagatedDi` (the B63 dbsScore ride pattern); xstock: `imfResult.metrics.DI` hoisted (`eval-cycle.ts` `laneRealDi`). HONEST-ABSENT: when no real DI exists (IMF didn't run / scanner gap) the kernel input is `undefined` → the kernel's documented `DI = 50` default (`net-expectancy-kernel.ts:91`) — never a fabricated stand-in; capture records `realDiAtOpen: null` + `kernelDiInputAtOpen: 50` honestly.
**Blast-radius verification:** `predictiveConfidence` appears ONLY on removal lines in the diff (single-diff proof, Langston Step-4 per-point AGREE); bench tsc baseline OK; vitest 2244/0; CI 4-green run 29268986981; deployed commit `3aab09d99`.
**Known residual (flagged, NOT silently reconciled):** crypto DI and xstock DI are TWO DIFFERENT FORMULAS sharing one name (trend-straightness `|net|/path` vs signed direction `(net/abs)×50+50`) — divergence homed at #502 (Phase-25 calibration arc).
**Archive:** git history is the authoritative archive (inline expressions; no `.removed` file applicable).

## B-OPS-PM2-LOG (#499) — 3 stale log-file artifacts deleted 2026-07-13 (CC-A, Langston-approved)
- `/home/deploy/.pm2/logs/dawntrader-out.log` (1.5GB, frozen 2026-04-03) — abandoned old default location, orphaned when pm2 log paths moved to `/var/log/dawntrader/`; no open holder (verified). 
- `/home/deploy/.pm2/logs/ml-service-error.log` (288MB) + `ml-service-out.log` (9.8MB) — the ml predictive microservice was RETIRED in B-NEW-54; the pm2 God daemon still held write fds (fd24/fd3), so `rm` + `pm2 reloadLogs` were both required to release the inodes. 
- Blast-radius: none — pm2 configured paths point at `/var/log/dawntrader/{out,error}.log`; no live consumer. ~1.86GB reclaimed. git history is not the archive here (runtime log artifacts, not code).

---

## 2026-07-14 — the two standalone VTS `computeNetExpectancyKernel` calls (#503, P19-B8.5c)

**Removed by:** CC-B, P19-B8.5c (Langston Step-2 PROCEED — his design ruling: "deleting both standalone calls and re-pointing to `decision.taker.*` is structurally sound — the drift class dies because there's no second site left to keep in lockstep").
**What:** the lane-local kernel invocations at `server/services/vts-runner.ts` (~:1682, Directive 11.8B-A2 era) and `server/asset_classes/xstock_spot/eval-cycle.ts` (~:733, B79.0m.b2 era), plus their now-unused imports and the two false comments claiming `decision.takerNetEV == kernelResult.netEV`.
**Why:** both passed `totalFriction` as a round-trip FRACTION where the kernel contract requires PRICE-UNIT dollars (`netEV = pWin·distTarget − pLoss·distStop − totalFriction`, distances in dollars) — friction mis-scaled by ~entryPrice×, direction flipping at $1. The gates had already been silently corrected by the B7.2b/d switch to `chosenNetEV`; these calls survived only as contaminated telemetry/archive feeders (#503).
**Replaced with:** reads from the shared `decideMakerTaker` result — `taker: NetExpectancyKernelResult` carries the full decomposition (netEV/rawEV/netRewardToRisk/totalCost/pWin/distances); the crypto attached `signal.netEV` now carries `chosenNetEV` (the number the lane's floor actually gated — Langston-blessed, closes a latent taker-vs-chosen inconsistency). The fraction variables SURVIVE for their two legitimate RATE consumers (`checkPreOpenGates`, which multiplies by price itself, and the payload rate fields).
**Blast-radius verification:** grep-proven consumer enumeration (pre-audit §2, every `kernelResult` token dispositioned); zero external callers (lane-local consts); reject-on-throw parity preserved (the xstock decision call gained the deleted call's try/catch semantics); admit-rate invariance asserted at Step-7. Archive: git history authoritative (inline call sites).

---

## 2026-07-15 — the 8.9.4-Patch book "sequence validation" block + `lastSeq` field (#507 predecessor, P19-B8.5 mini-cycle 4)

**Removed by:** CC-B, P19-B8.5 switch-on mini-cycle 4 (Langston Step-4 APPROVED — his re-derivation: "validating against noise; `next <= prev` on a uniform 32-bit value fires ~half the time; no legitimate out-of-order protection is lost because none ever existed here").
**What:** the checksum-as-sequence block inside `handleV2BookUpdate` (`server/exchanges/kraken/kraken-websocket-adapter.ts`, 8.9.4-Patch era) + the `private lastSeq: Record<string, number>` field and its two cleanup references (softResubscribe delete, full reset) — all 5 `lastSeq` tokens in the file, independently enumerated by Langston at Step-4.
**Why:** Kraken v2's book `checksum` is a CRC32 of the top-10 book STATE — uniformly distributed per update, NOT a monotonic sequence (v2 deltas carry no sequence number; that was v1). The block deleted the ENTIRE per-symbol mini-book whenever the CRC failed to increase (~half of all updates; measured live 2026-07-15: 32,521 book deletions in one log window, TAO/USD wiped 13,839 of 23,939 updates = the coin-flip rate) and never resubscribed afterward, so books rebuilt from deltas alone and the #295 open-depth gate saw `no_book`/`thin_book` on nearly every promotion. Latent since 8.9.4 — nothing consumed `getBookForFill` until the depth gate went live at the B8.5 switch-on.
**Replaced with:** nothing (deletion, rule 18) — the mini-book is maintained purely by snapshot+delta, the pre-8.9.4 status quo. REAL book-integrity validation (CRC32 per Kraken's documented algorithm + resubscribe-on-mismatch) is a named future build: RUNNING_ISSUES #507, Phase-20 hardening.
**Blast-radius verification:** `lastSeq` had zero consumers outside the deleted block + two cleanup lines (grep-proven, Langston-verified independently); tsc baseline clean; full unit suite 2121 passed. Archive: git history authoritative (inline block).

---

## 2026-07-15 — the non-anchor portfolio_state.balance writers (single-writer cut, P19-B8.5)

**Removed by:** CC-B, P19-B8.5 fix-round (Kyle structural directive 2026-07-15 — "make the ledger use ONLY the correct numbers and feed"; Langston-endorsed same day).
**What:** (1) `confirmPortfolioBalance` (active-engine-service, Phase-27.F.14.D-POST era — zero callers since B8.2/41D retired the confirmation gate); (2) the REB 2.8.11 session-start balance WRITE + its previous-balance cache + write-failure rollback framework (became read-and-verify: the ANCHOR_ASSERT re-aligns the SESSION row from the ledger, never writes portfolio_state); (3) the reset route's portfolio_state upsert + its `newBalance` mint param (reset = cleanup only; the param now 400-refuses like the B8.2 start-new refusal); (4) the `PATCH /active-engine/config` starting_balance write leg (zero client callers; route stubbed 410 for external-caller honesty — Langston to rule stub-vs-full-delete at Step-4); (5) `storage.upsertPortfolioState` + `storage.updatePortfolioBalance` (methods + IStorage entries — zero callers after 1-4); (6) the initializer's raw genesis writes incl. the paper $1000 default (a silent mint of the $800-clobber class) — genesis now flows through `executeReanchor('launch_snap')` from the real Kraken balance, and refuses to invent a number when Kraken is unreachable.
**Why:** the $800-clobber incident proved the working balance could drift from the anchor ledger through any of these paths. Single-writer: `executeReanchor` (portfolio-anchor-service) is now the ONLY code that writes `portfolio_state.balance`; the morning's ANCHOR_GUARD override decayed into an assertion that cannot fire.
**Also fixed in the sweep (same wrong-shape class as the $800 bug, #510 scope):** the reset route's balance echo read `systemContext.id` as globalContextId (always missed the 'default' row) then `.cash` (a column P19-B3b established doesn't exist) — it echoed a hardcoded $10000 every time; now reads the real row/field or 409s.
**Blast-radius verification:** all 7 writer sites from the D audit enumerated + dispositioned; zero remaining references (grep + tsc clean at the bench); rollback = git history (inline deletions).

## 2026-07-16 — `server/services/dynamic-slots.ts` (P19-B8.7 OBJ-3)
- **What:** `getDynamicSlots(mode)` — computed a "slot count" as floor(maxTotalExposurePct ÷ maxPositionPercentPct) with hardcoded fallbacks (8/40/12) when guardrails were unreadable.
- **Why removed:** the number it produced was never the constraint the engine enforces (admission gates on `guardrails_v2.max_open_positions` via buildSettingsFromGuardrails — active-execution-engine.ts promotion sites); its only consumer was the active-trades API display, which rendered a phantom "of 5" cap + a false OVER LIMIT banner (Kyle 2026-07-16). Display re-keyed to the real constraint; the ratio has no remaining reader.
- **Blast radius verified:** repo-wide grep post-swap = zero callers (the only other hit, `m5e-validation-service.ts:114`, is that file's OWN private function of the same name — untouched, noted in RUNNING_ISSUES as carrying the same fallback pattern).
- **Archive:** `1-system-manual/_archive/deleted-code/dynamic-slots.ts.removed`; git history authoritative.

## 2026-07-16 — `AnalyticsPanel` ("Current Simulation Performance Analytics") in `trade-history-tab.tsx` (P19-B8.7 OBJ-6, Kyle-approved delete)
- **What:** the header analytics section on the Paper Closed Trades tab (component + its range selector + orphaned locals: `Analytics`/`AnalyticsResponse` interfaces, `EMPTY_ANALYTICS`, `MetricCard`, `ALL_STRATEGIES` — the last carried a stale 9-strategy list with a dead `range_trading` key).
- **Why removed:** every metric it displayed (win rate, TP/SL split, net P/L, averages, profit factor, by-strategy) exists on the per-mode Dashboard tab (B8.3), which is richer (Net R, fee drag, drawdown) and per-mode. Kyle confirmed delete 2026-07-16 ("as long as there's not something else I'm missing" — the something-missing check: the by-strategy mini-list is covered by the Dashboard's By-Strategy table).
- **Blast-radius verified:** the `/api/active-engine/trades/analytics` ENDPOINT is KEPT — second consumer traced (`mode-dashboard-tab.tsx:105`). Post-cut grep: zero references to the removed locals; tsc baseline OK.
- **Archive:** git history (commit carries the full component); removal note left at the render site.

## 2026-07-16 — the `initializeQueues` DB session sweep in `operation-queue.ts` (B-STAGING-LIVENESS-WATCH OBJ-2, #520)
- **What:** the "41F-B-5 orphaned session recovery" block (~:296-316): selected every `active_engine_sessions` row with `status='running'` at boot and unconditionally marked it stopped.
- **Why removed:** it predates the R9.3.HF-4.FIX auto-resume and its premise ("running rows should have been stopped on previous shutdown") became FALSE the day resume existed. Because `index.ts` runs `initializeQueues()` (:422) BEFORE `resumeActiveEngines()` (:437), the sweep deterministically destroyed the session the resume needed — every process restart silently halted paper-active trading (#520; observed live all day 2026-07-16, manual continue-start after each deploy). Boot session disposition now has ONE owner: `resumeActiveEngines` (resume, or refuse loudly via the B8.2 gate — refusal now also marks the row stopped).
- **Blast-radius verification:** sole caller of `initializeQueues` = `index.ts:422`; the deleted block's only effect was the row close (no consumed return value); the in-memory manager/global-engine cleanup below it is KEPT unchanged. tsc baseline clean.
- **Archive:** `1-system-manual/_archive/deleted-code/operation-queue-session-sweep.removed` (git history authoritative; pre-delete ref `d10a24487`).

## 2026-07-17 — third-party display price fetchers in `live-pricing-adapter.ts` (P19-B8.9 OBJ-1, venue-only at-source)
- **What:** `fetchFromBinance` + `fetchFromCoinGecko` (private fetchers) + the exported `binanceSymbolFor` routing guard (B8.5 soak fix C), plus the Binance-first + CoinGecko legs of `fetchLivePrice` (chain re-ordered to Kraken-REST-or-nothing), the `'binance' | 'coingecko'` source-union members, the `'binance_ws'` `updateCache` member + its two collapse-to-'binance' ternaries (cache write + frontend broadcast — the fifth mislabel of the B8.9a family), and the `binance_rest`/`coingecko` entries of five drifted inline `restFallbackSources` lists (4× routes.ts + active-portfolio-manager.ts, folded to the shared `isRestFallbackSource` predicate).
- **Why removed:** Kyle structural directive (venue-only): the actionable path went venue-only at 347e9534b; this is the at-source half — stop FETCHING backup prices at all. Third-party APIs were the PRIMARY display fallback (Binance tried first), so the UI could show a Binance number for a position the engine prices and exits via Kraken — the display/execution venue split-brain. The B8.5 ghost-market guard (`binanceSymbolFor`) died with the fetcher it guarded. Replaced by: honest venue-quiet display state (OBJ-5).
- **Test retired with its subject:** `server/tests/unit/p19-b8-5-exit-integrity.test.ts` — on-disk content was SOLELY the 11 `binanceSymbolFor` assertions (one describe, 34 lines; authorship-confirmed by CC-B on channel); skip-rail/exit-integrity coverage lives in `p19-b6-6-price-liveness.test.ts` + `p19-b8-9a-source-tag-honesty.test.ts` + the new `p19-b8-9-venue-only-source.test.ts`.
- **Left intentionally:** `server/market-data.ts:113` has its OWN separate `fetchFromCoinGecko` (different subsystem — Langston Step-4 Condition 2; untouched, its own future disposition); the adapter's `mock` guard (dormant, Phase-20 retirement item); `entry_seed`/`last_known_good` writers (KEEP verdicts, OBJ-3 table in the pre-audit).
- **Blast-radius verification:** zero remaining `fetchFromBinance|fetchFromCoinGecko|binanceSymbolFor|binance_ws` references in the adapter/callers (grep); tsc baseline + full vitest at the bench (see completion report).
- **Archive:** `1-system-manual/_archive/deleted-code/live-pricing-adapter.third-party-fetchers.P19-B8.9.ts.removed` + `p19-b8-5-exit-integrity.test.P19-B8.9.ts.removed`; git history authoritative.

## 2026-07-22 — three dead ranking-component columns on `rtb_signals` (B-RANKING-COMPONENT-CAPTURE, #555)
- **What:** `rtb_signals.regime_weight`, `.hybrid_score`, `.decay_penalty` (schema entries in `shared/schema.ts`, the matching `onConflictDoUpdate` mappings in `storage.ts`, and the columns themselves via `2026-07-22-b-ranking-component-capture-drop-dead-columns.sql`).
- **Why removed:** NULL on 100% of rows for their entire existence. The queue-insert builder (`ready_to_buy_service.ts` `insertData`) enumerates 26 fields and never included these three, so the storage upsert mapping was fed `undefined` on every write — writer-shaped code pointing at nothing. Their sole consumer (the shadow-pairing selection-quality capture) is re-pointed to `metadata`, the established SSOT for these derived components (the same builder already reads `meta.atr` / `meta.sourcePool` / `meta.rankingScore`). §15: removed rather than left lingering — a NULL column that looks wired actively misleads, and it had already nearly produced the wrong disposition once (a stale "DORMANT" comment on the consumer, corrected in the same batch).
- **Keep-as-data did NOT apply:** contrast the `paper_sim` discriminator precedent, which holds real stored data. These columns contained nothing to preserve, so the drop loses no history.
- **Blast-radius verification:** reader census independently re-derived by Langston at `58d8f8f94` (not taken on report) — `git grep -w "s\.(hybridScore|decayPenalty|regimeWeight)"` returns exactly three lines (`:2222/:2224/:2225`), all inside the single shadow-pairing capture block, zero other column reads; every other `regimeWeight`/`hybridScore` hit in the tree is a different receiver (SQE input objects, MCE output, score-calculator, config weights, a slippage alias in `cost-telemetry.ts`). No DB-side dependency: a live `pg_depend`/`pg_rewrite` query returned ZERO views or matviews referencing `rtb_signals`. **tsc baseline clean after the schema removal — the machine-checked version of the census: a missed reader would have failed loudly.**
- **Deploy ordering (load-bearing):** code deployed FIRST, migration applied second. The schema fields leave in the same commit so live code never SELECTs the dropped columns; running the migration against older code would have broken its SELECT.
- **Archive:** rollback migration `2026-07-22-b-ranking-component-capture-drop-dead-columns-rollback.sql` restores the columns as nullable `decimal(5,4)` (shape only — there was never any data to restore). Git history authoritative; pre-delete ref `fb16aec48`.

---

## `exit_integrity.max_equity_tick_age_ms` — the flat 90-second xStock mark-staleness ceiling (P19-B8.5e, 2026-07-22, `#548`)

- **What:** the single global DB constant that decided how old an xStock mark could be before the exit path refused to evaluate a position against it. Seeded 2026-07-16 (`2026-07-16-p19-b8-5-equity-tick-age.sql`), value `90000`.
- **Why removed:** REPLACED, not merely obsoleted. P19-B8.5e derives the ceiling per symbol and per position (`clamp(budget/σ_effective, floor_ms, cap_ms)`). Measured, the one number was simultaneously **too loose** on the fastest symbol (blind to ~4% of adverse movement) and **too tight** on the safest (49 refusals/24h on ordinary quiet trading) — symbols whose risk-per-second differs ~11× cannot share a constant.
- **Why DELETED rather than scheduled (§18):** leaving the row is exactly the "looks governed, is inert" state this batch's own migration argues against 20 lines earlier. Decided AT the find.
- **Blast-radius verification:** full-repo census on the RAW constant name (not just an ORM spelling — the lesson from the `xstockSpotTickerSnap` false-absence): **2 code references**, both rewritten by this batch, plus its own migration pair. **Zero** UI, API, or telemetry readers. Independently re-derived by Langston at the ref — the only surviving `.ts` hit is a `WAS:` comment.
- **Rollback:** the rollback migration **RESTORES** the row at its pre-B8.5e value `90000`. ⚠️ **Load-bearing:** reverting the code WITHOUT this restore leaves every xStock position fail-safe-skipping its exit evaluation — a worse state than either version.
- **⚠️ Deploy-ordering lesson (recorded, not buried):** the retiring DELETE was applied while the OLD code was still running, so for ~4s every xStock position logged `knob unavailable — fail-safe skip`. It failed SAFE (skip, never act on an unvalidated mark), but **a retirement DELETE should land WITH its code, not before it.**
- **Commit:** forward `e48a623da` (scoped by `asset_class` at Langston's nit so it is symmetric with its rollback), hotfix `1f0ade30e`.

---

## `AdaptiveRatioManager` + the telemetry pool-aggregate limb — the dynamic ideal/rotational scan split (B-ARM-REMOVAL, 2026-07-28)

- **What:** `server/services/adaptive-ratio-manager.ts` in full; the adaptive branch in `adaptive-scan-manager.ts` (`useAdaptiveRatio`, `ratioUsed`, `setAdaptiveRatioEnabled`, `getAdaptiveRatioState`); `getPerformanceByPool` + `getPoolComparison` (`telemetry-repository.ts`); and the whole pool-aggregate limb in `telemetry-aggregator.ts` — `poolAggregates`, `updatePoolAggregate` + its guarded call site, `getPoolPerformanceComparison`, `resetPoolAggregates` + its call inside `flushStaleTelemetry`, the exported `PoolPerformanceAggregate`, the persist key and the guarded restore block. **`PoolType` KEPT** — it still types `entry.pool`.
- **Kyle's authorisation (2026-07-28):** *"The ideal vs. rotational pool was a good idea in theory - best performing get scanned more often - but it doesn't sound like its been implemented in a way that is working effectively. If we can't improve upon it, we can do away with it."* **The improvement path was tested and failed on arithmetic (below), so the condition was met and measured, not assumed.**
- ★ **Why removed — THE KNOB NEVER REACHED ALLOCATION.** `actualIdealCount = min(ceil(300 × ratio), availableIdealCount)` (`adaptive-scan-manager.ts:212-217`). Measured on `/var/log/dawntrader/out.log` (control: 1,155 `[11.4B.2-R1]` lines present — an empty grep would have meant something): `Target: Ideal=151, Available=16, Actual=16+284=300`, `UNDERFLOW PROTECTION` firing, cycle composed **4%/78%**. `Available` over 200 consecutive cycles: 0 (52×), 1 (36×), never above **16** against a target of 151; today avg **5.6**. Pre-cut archive (control: 4,265 lines): avg 31.1, **max ever 60** — still far below target. ⇒ **the clamp bound on EVERY cycle in all observable history, so the dynamic ratio and a fixed one resolve to the SAME allocation. The removal is behaviour-neutral BY MEASUREMENT.**
- **Why the design could not be repaired:** (1) its SQL evidence source, `telemetry_history` per pool/regime over 24h, holds **ZERO rows and always has** — the writer is fenced by `shouldPersist()` = `(mode === 'live') || force`, and we have never run in live mode, so *learn during VTS, apply at launch* never had a data path; (2) its in-memory source is well-fed but its damper, `computeConfidence = min(1, totalSamples/100)`, is a **pure volume counter** that saturates at 100 samples and never returns — at the measured 28,238 samples it is, by design, incapable of restraining anything; (3) `computePoolScore = winRate*0.6 + avgEdge*0.4` where `avgEdge` traces to `avgFinalScore`, fed `finalScore ?? 0` since #558 A2; (4) **`MIN_SAMPLES: 3` is dead config** — assigned at `telemetry-aggregator.ts:141`, read by nothing.
- ★ **The decisive argument is the PURPOSE TEST, and it stands independently of every measurement above (Langston):** this knob allocated **scan attention**, while the binding constraint is the net-EV/fee **qualification** drought (#570). **The funnel is dry at the qualification stage, not the looking stage — tuning attention upstream of a dry gate buys nothing.**
- **Taxonomy — NOT a defect (rule 24, bucket 2/3):** nothing malfunctioned. **The design did not survive its own inputs.** Framing it as a bug invites *"then fix `computeConfidence`"* and relitigates a settled decision.
- **Why the aggregate limb went too, rather than being left write-only:** deleting only the getter would have left `updatePoolAggregate` writing state nothing could read, with the snapshot serialiser as its sole remaining consumer — the #568 class inverted, and precisely what a later maintainer deletes as obviously dead. Two affirmative reasons to cut it: its input has been a zero since #558 A2, so it would have persisted a **decaying** number to disk every 60s forever; and it measures **win rate**, the statistic §0 rejects and the reason this component died. **Preserving it would hand the wrong metric to whoever builds pool quality next.**
- **No migration:** the state file (`logs/telemetry_state/aggregator_state.json`) is module-local, written and read only by `persistTelemetryState`/`rehydrateTelemetryState`, and the restore was key-guarded — a leftover key in an existing on-disk file is ignored by `JSON.parse`. Nothing reads `version`.
- **Blast-radius verification:** whole-tree census independently re-derived by Langston; sole production caller of `getPoolPerformanceComparison` was `adaptive-ratio-manager.ts:104`. **tsc total 394 = unchanged baseline, zero errors referencing any deleted symbol.** Seven affected suites green, 56/56. ⚠️ **The test count was 7 files / 25 sites, not the 4 either census first named** — `b79-0n-orchestrator-consumer-swaps.test.ts:119-123` holds negative fences asserting the ARM is *not* constructed; they survive and now pass trivially.
- **Tests — the SUBJECT-vs-PROBE rule (Langston; worth reusing):** a test whose **subject** is the deleted component dies as a unit; a test whose subject is a **surviving invariant** that merely used a dying symbol as a **probe** is **re-pointed, never deleted**. `b79-0n-telemetry-isolation.test.ts` is the second kind — its subject is B79 per-class instance isolation — and was re-pointed to `getRecordCount`/`getPairCount`, keeping coverage that had nothing to do with this batch.
- ★ **LEFT INTENTIONALLY (so a later grep does not read as a missed sweep):** `PoolType`, `entry.pool`, `getTopPairs`/`getTopPairsWithPool` and the ideal/rotational pools themselves are UNTOUCHED. **The pools survive; only the dynamic split between them is gone.** Pool MEMBERSHIP remains outcome-blind — `getCompositeScore` blends four pre-trade estimates off a single `latest` observation — which is a **recorded, unfixed** defect (**#597**), not something this batch addressed.
- ★ **THE FUTURE PATH — the idea was sound, the implementation could not measure it.** Scanning better performers more often is right in principle. If a real per-pool evidence base ever exists, the principled version is **discounted Thompson Sampling on net log-growth** (Kelly = the rho=1 manipulation-proof measure; win rate is the most manipulable statistic available), over a window **far wider than 24h-per-regime**, and gated on **#596** (representativeness of the outcome corpus — a lane-selected sample is biased in a way no statistics repair). **Do not resurrect this component; rebuild from Net Expectancy.**
- **Archive:** `1-system-manual/_archive/deleted-code/b-arm-removal-adaptive-ratio-manager.ts.removed` — recorded by git as a **rename at 100% similarity**, so `git log --follow` traverses the file's full history. Git history authoritative.
- **Commit:** `e3a22c15a` (Step-3). Scope: `Claude Comms and Packages/Scope Files/B_ARM_REMOVAL_SCOPE.md`.

## 2026-08-04 — GitHub classic token `replit-dawntrader` DELETED (credential, not code)

**What:** Kyle's classic personal-access token `replit-dawntrader` — **`repo` scope (full code read/write), NO expiry**, created for the Replit-era GitHub integration. Deleted by Kyle in the GitHub UI 2026-08-04, on CC-B's recommendation, surfaced while provisioning Langston's board token.
**Why:** Replit is FROZEN (rule 2, since 2026-03-30). The token's "last used within the last 5 months" was consistent with nothing touching it since the freeze. A non-expiring, code-writing credential for a decommissioned integration is a standing risk with no owner.
**Blast-radius verification (measured before deletion, with a positive control):** all three infrastructure pulls from GitHub authenticate WITHOUT any embedded token — staging app clone + governance-checker clone + Helsinki backup mirror all use plain `https://github.com/kylegjordan/DawnTraderV3.git` remotes; no `.git-credentials`/`.netrc` on either box; the mirror's push URL remains the deliberate `DISABLED://` sentinel. The detection filter was control-tested against a synthetic embedded token and caught it. CC-B's own laptop access rides Kyle's keyring login, not this token.
**Effect:** frozen-Replit's last standing write path to the repository is severed BY CONSTRUCTION — rule 2 goes from a policy we obey to a fact the outside world enforces (the impossible-over-intercepted principle, same as the mirror's disabled push URL). Worst case: anything obscure still holding it now fails LOUDLY with an auth error naming its cause.
**Note for future greps:** Replit references in code/docs are historical; as of this date there is NO live credential by which Replit can reach the repository.

## 2026-08-05 — `.github/workflows/deploy-staging.yml` DELETED (B-DEPLOY-LOCK OBJ-8, #649)

**What:** a DORMANT GitHub Actions deployer — EC2-era TEMPLATE, triggered on a `staging` branch that has never existed, secrets unset, **zero runs ever (verified at the runs API, not the file header)**. Surfaced by the #649 pre-audit census as a fourth deployer nobody remembered; **decided DELETE at Step-2 (Langston re-derived it himself).**
**Why:** it prescribed a `git pull`-based deploy chain contradicting `dt-deploy`, and a future `staging` branch + secrets would have woken it SILENTLY — an automated deployer outside the lock. We are on Hetzner; the EC2 infrastructure it documents will never be provisioned.
**Blast radius:** zero callers, zero runs, zero secrets configured; referenced by name in `deploy/DEPLOYMENT.md:132-134`, which joins the OBJ-5 sweep. Archive copy: `_archive/deleted-code/deploy-staging.yml.removed` (git history is the authoritative archive). **CORRECTED IN BODY at Step-4 (Langston): the original claim "nothing references the workflow by name outside itself" was FALSE — `deploy/DEPLOYMENT.md:132` lists it as a deploy path and `:134` names its secrets. That doc is now the SIXTH OBJ-5 sweep site.**

## 2026-08-06 — B-TRADE-TIER-REGISTER (#599): two deleters removed (rule 18)

| What | Why | Blast-radius verification | Archive | 
|---|---|---|---|
| `sweepClosedOpenTrades` (fn, `vts-trade-persistence.ts`) + its boot call (`server/index.ts`) | Disposition (4): the per-boot GC raced the cron sweep’s new archive-before-delete lane on the same predicate and deleted WITHOUT archiving at nearly every restart | State-write census clean (console lines + a return DISCARDED by the only caller); zero surviving readers; subject unit-suite removed per SUBJECT-vs-PROBE; the `closed_gc_retention_days` constant STAYS (the cron lane’s hot window — the #1359 constant-starving trap cited in-scope) | `_archive/deleted-code/sweepClosedOpenTrades.ts.removed` |
| `cleanOldClosedTrades` (impl + interface line, `storage.ts`) | Disposition (5): dead (ZERO callers, Langston-enumerated) but live-callable AGE-based deleter on the exact table the batch archive-gates — the accidental-re-entry hazard §15 exists to kill; superseded by the archive lane | Caller census: interface + impl only; no state written beyond its deletes; tsc baseline unchanged (393) | `_archive/deleted-code/cleanOldClosedTrades.ts.removed` |

---

## 2026-08-07 — `adaptive-guardrails` (the legacy adaptive tuner) + its six endpoints — B-SIZING-DEC-RESTORE obj-11 (#659)

**WHAT:** `server/services/adaptive-guardrails.ts` (616 lines, `AdaptiveGuardrailsService`) and the SIX `/api/learning/*` routes that were its only live reachability — `GET /learning/telemetry/:mode`, `GET /learning/behavioral-log/:mode`, `GET /learning/history/:mode`, `POST /learning/snapshot/:mode`, `POST /learning/rollback/:mode`, `PUT /learning/mode/:tradingMode` (`routes.ts`, 128 lines removed).

**WHY:** disposition **(5) — dead code that should stay gone.** Kyle ruled it legacy 2026-08-06 and folded the deletion into this batch 2026-08-07 (*"delete the legacy tuner also"*). Its write path `applyAdaptiveAdjustments` had **zero callers**; the six endpoints had **zero client consumers**.

**★ WHY IT MATTERED MORE THAN "DORMANT CODE":** the write path set **`portfolioRiskPerTradePct` and `maxOpenPositions`** on `guardrails_v2` stamped `lastUpdatedBy: 'LATTI_ADAPTIVE'` — **the exact two fields this batch exists to fix.** Wired, it would have silently overwritten Kyle's guardrail values.
**DID IT EVER FIRE? NO — measured, with a positive control.** Object `guardrails_v2` (staging), population ALL rows (2): stamps `(null)`×1, `p19-b8-5-sizing-tune-2`×1, **zero `LATTI_ADAPTIVE`**. The control is that same query returning the `p19-b8-5` stamp, so the absence is evidence, not a broken read. Corroborated by `behavioral_log` = **0 rows**. **Loaded but never fired — no historical contamination.** (Langston re-derived this himself on the staging DB before approving.)

**BLAST-RADIUS VERIFICATION:**
- Reach census, both import syntaxes: after the cut, static `from '…adaptive-guardrails'` = 0, dynamic `import('…adaptive-guardrails')` = 0, any mention anywhere = 0.
- §9.5(a-ii) state-write census — three write targets: `behavioral_log` (no external readers, 0 rows) · `learning_history` (no external readers, 2 rows) · **`guardrails_v2` — LIVE readers at `reasoning-orchestrator.ts:500-502` and `state-awareness.ts:255-256`, so THE TABLE STAYS; only the tuner's write was removed.**
- CI's own gate run locally: 392 errors vs baseline 394 — **two errors fixed, zero regressions.**

**⚠️ SURGICAL, NOT A SWEEP:** the `/api/learning` **namespace survives** — ~30 other routes there have live client readers (`enhanced-system-monitoring.tsx`, `learning-network-tab.tsx`, `ai-transparency.tsx`). Only the six tuner routes were cut.

**ARCHIVE:** `1-system-manual/_archive/deleted-code/adaptive-guardrails.ts.removed` + `adaptive-guardrails-routes.ts.removed`.
**RE-ENTRY FENCE:** `server/tests/integration/b-sizing-legacy-deletion-fence.test.ts` — 6 tests, **mutation-proved three ways**: a re-introduced *dynamic* import fails it (the syntax a naive static-import fence misses — measured 0 static vs 6 dynamic before the cut); a re-introduced endpoint fails it; **and a simulated namespace sweep fails it**, so an over-broad "cleanup" breaks CI instead of the UI. Includes a positive control on the file walk so the fence cannot go vacuously green.

## 2026-08-18 — `FeatureEnrichmentService.saveEnrichedFeatures()` (dead method) — P19-B-PERPFEED fix-on-find (#690)

**WHAT:** the `saveEnrichedFeatures` method in `server/services/feature-enrichment.ts` (a `feature_snapshots` writer), removed during the #690 chronology fix. Method only — the file stays live (its enrichment path serves `/api/learning/features/:symbol` + the formula audit).
**WHY:** zero callers anywhere in the tree (repo-wide grep, both call syntaxes) — it could never execute.
**BLAST RADIUS:** §9.5(a-ii) state-write census: it wrote `feature_snapshots` via `storage.createFeatureSnapshot`; because the method was never called, the table already received nothing from this path, so no reader loses a live writer. `storage.getLatestFeatureSnapshot`/`createFeatureSnapshot` remain untouched. **CORRECTED 2026-08-18 (Langston, 37a294867 re-review): this entry originally added “(other users exist)” — true when written, made FALSE by the data-normalization deletion in the SAME commit (it was the other user). Census at 37a294867: createFeatureSnapshot / getLatestFeatureSnapshot / getFeatureSnapshots exist only at their storage.ts definitions — zero writers, zero readers tree-wide (positive control: the same instrument finds the live enrichFeatures caller at server/routes.ts:17114). `feature_snapshots` + its three storage methods are fully ORPHANED — bucket 3, HOMED in the P19-B-PERPFEED close-out sweep (owner CC-C) alongside the orphan equity_* constants; the table drop is migration-level, so it goes through the sweep's reviewed batch.** tsc after the cut = 391 errors = the frozen baseline, zero regressions.
**ARCHIVE:** git history at the removing commit (single-method cut; no `.removed` file — the file itself survives).

## 2026-08-18 — `data-normalization.ts` (dead Replit-era service, same defect class as #690) — P19-B-PERPFEED rule-18(a) deletion

**WHAT:** `server/services/data-normalization.ts` (`DataNormalizationService` — z-score/min-max normalization + volatility/liquidity scoring), whole file.
**WHY:** surfaced by Langston at the #690 Step-4 review — the defect class was "consumers of `getPriceData`," not "consumers of feature-enrichment," and this file carried the same head-slice defect (`slice(0, window)` on the ASC source, normalizing against the OLDEST window). It is DEAD: zero importers tree-wide (server/shared/client, both class and instance names — verified independently by BOTH Langston and CC-C). Rule-24 bucket 3 → rule-18(a) delete-on-the-spot.
**BLAST RADIUS:** §9.5(a-ii) state-write census: its `storage.createFeatureSnapshot` call sat in a never-imported file — wrote nothing at runtime, no reader loses a live writer; the storage methods survive. tsc after the cut = 391 = frozen baseline.
**RESIDUE:** zero surviving references outside the archive copy and the frozen backup zips/chat-archives (Langston-verified at 37a294867). *(An earlier draft of this line pointed at the frozen export's `enrichFeatures` reference — wrong symbol: that is a surviving live method of feature-enrichment.ts, not residue of this deletion; corrected 2026-08-18.)*
**ARCHIVE:** `1-system-manual/_archive/deleted-code/data-normalization.ts.removed` + git history at the removing commit.
**COMPANION HARDENING (same commit, Langston's non-blocking notes):** `getPriceData` now carries its ASC ordering contract AT THE SOURCE (`storage.ts`); the two rebuilt audit tests use hardcoded expected literals (0.043668 / 0.5) independent of the implementation's slices, and the SMA sample got margin (30 rows vs the 25 boundary).

## CREW COORDINATION BOARD — rules 25.a / 25.b retired from `CLAUDE.md` (2026-08-23, B-RULES-1c/1d)

**WHAT WAS REMOVED HERE:** the two always-loaded rules only (1,613 B). **THE CODE IS NOT YET REMOVED** — see the scheduled home below. Recording that split explicitly, because "retired" applied to a rule while the tool still runs is exactly the half-state rule 18 forbids leaving unnamed.

**WHY (Langston ruling 2026-08-23, delegated to CC-A + Langston by Kyle):** **three claims made, zero ever released**, aged 26d/26d/18d. A protocol nobody completes — so its empty state was never earned, and a *narrowed* board showing clear would be a stronger false all-clear than the broad one. Lifetime usage 2 commits / 3 Discord mentions across four sessions and two months. The race it was built for (#557, shared-index collision) became **structurally impossible** when each session got its own clone; the one real collision (`RUNNING_ISSUES.md`) was fixed **structurally** by the #702 per-session number blocks.

**BLAST-RADIUS AT THIS STEP:** rules-file text only. No code, no npm script, no service, no table touched. `crew board` still runs today.

**RESIDUAL, named per Langston condition 1 rather than conceded:** `CLAUDE.md`, `CONDUCT.md`, shared `MEMORY.md` — four sessions edit the same prose regions, number-blocks cannot apply, and a semantic collision merges cleanly. Detection-after-the-fact exists (`fresh-rules.mjs` + the Monday freshness review); prevention does not.

**HOME FOR THE CODE REMOVAL — `B-CREW-BOARD-REMOVAL`, OWNER CC-A, placed at `PHASE_19_PLAN.md` §governance row 11, gated on Kyle (a dependency, not a date; the original `DUE 2026-09-05` struck under §9.4, 2026-11-05):** `scripts/crew.ts` (10,850 B) · the `crew` script in `package.json:20` · any backing table, under a full §9.5(a-ii) state-write census. *(`crew-status-post.py` and `crew-status-audit.py` left this list 2026-11-05: removed by B-STATUS-BOARD OBJ-6, entry at the end of this log.)*

**RESTORE PATH:** git history is authoritative — the rules text is recoverable at any commit before this one, and the tooling is untouched at `HEAD` today. **Nothing here is unrecoverable.**


---

## `REPLIT_PUSH_SCRIPT.sh` — ALL THREE COPIES DELETED (2026-08-31, `B-CROSS-SESSION-BLEED` P9, Langston-authorised)

**WHAT WAS REMOVED:** three runnable copies of the Replit-era push script.

| path | blob **AT THE REF** | bytes | stored EOL |
|---|---|---|---|
| `REPLIT_PUSH_SCRIPT.sh` (root) | `b4ca7ac5c968a733d9779748d3bb3632a20e9b10` | 2,931 | LF |
| `Claude Comms and Packages/REPLIT_PUSH_SCRIPT.sh` | `9cd8585c1050334f11a6b793cf760420850f3bdc` | 3,022 | **CRLF** |
| `attached_assets/REPLIT_PUSH_SCRIPT_1772132688227.sh` | `9cd8585c1050334f11a6b793cf760420850f3bdc` | 3,022 | **CRLF** |

⚠️⚠️ **READ THE BLOB COLUMN BEFORE ANY FUTURE SWEEP, AND READ IT AT THE REF.** I first reported all three as *"byte-identical, blob `b4ca7ac5c`"*. **That was measured with `git hash-object` on my WORKING TREE**, where checkout had normalised the line endings on the way in — so three files that origin stores as **two different blobs** hashed identically for me. ★ **A deletion verified against `b4ca7ac5c` finds ONE file, removes it, and reads the sweep as COMPLETE while two survive.** Caught by Langston, who fetched all three at the ref and hashed them. **`wrong-object`, worktree-not-ref — in the batch whose entire subject is that class.** ⚠️ **And my own record had already refuted me: `RUNNING_ISSUES.md:3674` states the CRLF-stored blob while `:3817` asserted byte-identical — two lines of one file disagreeing.**

**WHY REMOVED:** all three ran `git add -A` at `:46` under `set -e` with **NO `cd` guard**, so they committed *whatever clone invoked them*. This was the second publication mechanism examined under `#753` — and it refuted my own *"only one thing could publish this"*. Replit has been **FROZEN since 2026-03-30** (`CLAUDE.md` rule 2), so nothing legitimately invokes them.

★ **SECOND DEFECT CLEARED BY THE SAME DELETION (Langston, and I had not named it):** `.gitattributes:12` `*.sh text eol=lf` **matches at any depth**, so both CRLF-stored copies were **permanently dirty in a fresh clone** — they can never match the declared attribute. ⛔ **A permanently-dirty file is exactly what an unguarded `git add -A` publishes.** The two defects compounded, and deleting all three clears both.

**BLAST RADIUS — VERIFIED, NOT ASSUMED.** `git grep` at the ref: **no code, no npm script, no CI job, no service invokes them.** Every reference is prose. Five live directives named them and are **archive-marked in place, NOT repointed** (below); every other match is a frozen scope file, a completion report, `_archive/`, or a Telegram archive — historical records, deliberately not rewritten (§2 precedent).

⛔ **DELIBERATELY NOT REPOINTED AT `scripts/github-push.sh` (Langston's ruling, and it overruled my recommendation).** That script hardcodes `REPO_DIR="/home/runner/workspace"` at `:18` and `cd`s into it under `set -e` at `:22`, so **off-Replit it ABORTS**. ★ **Repointing yields a safe no-op dressed up as a working path — a retirement wearing a fix's clothes.** `_archive/CLAUDE_CODE_PROJECT_INSTRUCTIONS.md:744` already calls **both** scripts deprecated.

**THE FIVE DIRECTIVES — DISPOSITION (5) RETIRE/MARK, not (2) update:**
`BATCH_19G_HF2/INSTRUCTIONS.md:32` — an **executed** batch's instruction record, same class as a frozen scope file; **archive-marked, history not rewritten** · `Claude Comms and Packages/Langston/AGENTS.md:27` · `Langston/skills/dt-master-workflow/SKILL.md:58` · `Langston/skills/dt-replit-ops/SKILL.md:25` **and** `:101`.
★ **The three Langston files describe a workflow where HE deploys to Replit and pushes. He does neither** (`CLAUDE.md` rule 4), and `Langston/BOOTSTRAP.md:86` already labels `dt-replit-ops` *"Legacy… historical/fallback"*. **`.claude/skills/` does not exist at the ref — these are repo-resident documents, unarchived and not loaded.** He authorised the marking of his own files explicitly; I did not touch them on my own judgement.

✅ **LEFT INTENTIONALLY, so a later grep does not read as a missed sweep:** `scripts/github-push.sh` **stays** — it is the guarded one (`cd` + `set -e` ⇒ aborts off-Replit) and it is the script `REPLIT_ONBOARDING_PROMPT.md:88` and `:118-126` mandate. ⛔ **Retiring those two pointers would have removed the SAFE path.** ⚠️ **My own pre-audit `:184` said to retire them and was WRONG**; verified at the file by both of us.

**ARCHIVE:** `1-system-manual/_archive/deleted-code/REPLIT_PUSH_SCRIPT.sh.root.removed` (2,931 B) · `…comms.removed` (3,022 B) · `…attached.removed` (3,022 B) — **written from the REF, not the worktree**, so the archived bytes are the bytes origin held.

**RESTORE PATH:** git history is authoritative; both blobs are recoverable at any commit before this one, and the `.removed` copies are for quick browse. **Restoring is a Kyle decision and would require re-arming the `cd` guard first** — the unguarded form is what made them dangerous.

⚠️⚠️ **AND THE ARCHIVE ITSELF SILENTLY BROKE THE THING IT WAS PRESERVING — caught by verifying the claim instead of asserting it.** I wrote the three `.removed` files straight from the ref, then checked whether each STAGED blob equalled the ref blob it came from. **Two did not.** `core.autocrlf` rewrote the CRLF-stored pair to LF on `git add`, so both archives collapsed onto the root blob `b4ca7ac5c` — **destroying the exact CRLF-vs-LF distinction whose loss had made the deletion census wrong one step earlier.** ★ **An archive that normalises is not an archive**, and this one would have read as complete and faithful while holding two files that never existed in that form. ⇒ **`.gitattributes` now carries `1-system-manual/_archive/deleted-code/REPLIT_PUSH_SCRIPT*.removed -text`**, and all three archived blobs are re-verified **equal to the ref blobs** at this commit.

⚠⚠ **SCOPED TO THESE THREE, AND THE NARROWING IS ITSELF THE FINDING.** My first attempt was the directory-wide `deleted-code/** -text`, and staging it showed **45 pre-existing `.removed` files from other batches flip to MODIFIED in one move** — the rule would have rewritten every archive in the folder, under my name, in a commit whose subject is three files. ★ **Rule 25.c exactly: the path is right, so the explicit-path habit cannot see it — the CONTENT was not mine to change.** Caught by reading the staged name-status instead of the stat summary. ⛔ **A future deletion archived here does NOT inherit the protection** — add its own pattern, or it will be normalised the same way. **Stated as a live gap rather than fixed broadly, because fixing it broadly is the thing that just went wrong.**

## `comms-infra/langston-memory/systemd/` — ALL FOUR TWIN UNIT FILES DELETED (2026-09-11, `B-LANGSTON-CONTEXT` Step-4 r2 FINDING-5, Langston-directed)

**WHAT WAS REMOVED:** a second copy of Langston's two scheduled units, in a directory nothing references.

| path | blob **AT THE REF** | bytes | stored EOL |
|---|---|---|---|
| `comms-infra/langston-memory/systemd/langston-size-watch.service` | `7057d159ba7cf460fba2913ea8bfce7a94952776` | 481 | LF |
| `comms-infra/langston-memory/systemd/langston-size-watch.timer` | `cee0c1cc3c76b8bc4911cc54aa7a39ed9f6bde41` | 734 | LF |
| `comms-infra/langston-memory/systemd/langston-selfmemory-backup.service` | `5be4a7185f5275bfe91a9edd324f56e57ee069ef` | 556 | LF |
| `comms-infra/langston-memory/systemd/langston-selfmemory-backup.timer` | `0367bb09d002754c37f3ae487dfcce6d467862a6` | 357 | LF |

**WHY REMOVED:** the copies were added at `f2a90077a` (2026-09-05, P-5). The host config was brought into `comms-infra/systemd/` at `d3415d059` (2026-09-11), and **that** directory is the one the install map names and the live units match. **The size-watch twin lacks `SuccessExitStatus=0 1`**, which the canonical unit and the live `/etc/systemd/system/langston-size-watch.service` (sha256 `97a28857d2a7`, equal to the canonical blob) both carry. A reinstall from the twin would have marked every correct breach day as failed. The other three were identical to their canonical copies, line endings ignored. A second copy that drifts is `fix-follows-pointer` waiting to happen: a correction lands in one and not the other.

**BLAST RADIUS — VERIFIED, NOT ASSUMED:** `grep -rnF 'langston-memory/systemd'` across the tree (excluding `node_modules`, `.git`) returned **zero** references. **Positive control:** the same search for `comms-infra/systemd` finds it named in 2 files. No install script, no verifier pair and no unit points at the twin directory. Langston's own `dt-review grep` returned zero hits for it as well.

**ARCHIVE:** `1-system-manual/_archive/deleted-code/langston-memory-systemd.<file>.20260911.removed` (four files, byte-for-byte from the ref). Git history is authoritative.


## 2026-09-13 — `_resolvePerStrategyMinRR()` in `server/core/calculations/expectancy.ts` — B-GEOMETRY-REACH-BASELINE (`#1052`, CC-B)

**WHAT:** the private helper `_resolvePerStrategyMinRR(assetClass, strategy)` (reorg-B2.3, 2026-06-27), ~2,087 characters including its docblock. It canonicalized the strategy token, fired `recordUnknownStrategyAtGate` on a miss, and returned either `min_rr_unknown_floor` or the per-(strategy×class) `min_rr`.

**WHY REMOVED, and it is rule 18 rather than tidiness:** this batch made `reach_atr_max` per-(strategy×class) too, resolved from the SAME canonical token. Keeping a second resolver would have meant **canonicalizing twice per gate call** — and `recordUnknownStrategyAtGate` increments its per-class counter on EVERY call, so the drift counter would have read double. Its logic is absorbed into `getPerClassTargetGate` unchanged: one canonicalization, one tripwire, both floors resolved from it.

**BLAST-RADIUS VERIFICATION:** `git grep` at the ref returned the symbol at exactly two live sites — its own definition and its single caller inside `getPerClassTargetGate` — plus three historical mentions in completion reports and a design ask, which are frozen records. **`min_rr` behaviour is UNCHANGED, and that was verified at the KEYS rather than from the tests:** the new unknown branch builds a `_classKey` identical in shape to the deleted helper's inline literal, the known branch builds a `_strategyKey` identical to its canonical key, and property evaluation order is unchanged (`floorPct` first on both paths). The untouched `reorg-b2-3-per-strategy-minrr.test.ts` passes (6 cases; its fixture gained the two new floor rows a required-row addition forces).

**ARCHIVE:** git history at `1b361c35f^` is the authoritative copy. **COMMIT:** `1b361c35f` (deleted), deployed `022fd27ad`.

## 2026-09-11 — the whole `cost_model` module (5 `module_constants` rows) + its `b72-warmup` prefetch entry — B-XSTOCK-FEE-CONTRACT (`#1010`, CC-B)

**WHAT WAS REMOVED.** The `module_constants` module `cost_model`, **all five rows** — `default_avg_return 0.005`, `default_slippage 0.0005`, `default_spread 0.0010`, `default_taker_fee 0.0026`, `max_cost_bound 0.01` — all written 2026-05-05 by `b72-step3-commit-b`. And the `'cost_model'` entry in `server/startup/b72-warmup.ts`'s `PREFETCH_MODULES`.

**WHY REMOVED.** Every one of the five had **zero production readers** (per-constant census at the ref; the only hit was a comment at `cost-metrics.ts:94`). Two were already filed as cleanup — `#133` (orphan `default_avg_return`) and `#134` (stale prefetch entry), open since 2026-05-22 — and `#133`'s own recorded fix shape named this batch: *"bundle into the next batch that touches `cost_model` rows."* Left in place, `max_cost_bound 0.01` also **contradicted** the code's live `MAX_COST_BOUND = 0.02`, so the module was a stale second opinion about cost that nothing read and anyone could have mistaken for the source.

**BLAST RADIUS — VERIFIED, NOT ASSUMED.** Per-constant reader census at the ref found zero production consumers; **positive control: the same census loop found 7 reads of `spot_taker_fee`**, so the instrument was shown returning a known positive before its silence was trusted. Rule 18 / §9.5(a-ii) deletion test applied: zero callers **and** no surviving reader of any state the rows fed.

**⛔ THE ORDERING CONSTRAINT, recorded because it is a boot hazard, not a preference.** `b72-warmup` **throws on any prefetched module with zero rows** — *"server should not start."* So the row deletion and the prefetch-entry removal **had to ship in the same deploy**, and they did (`b597f1bf2`, 2026-09-11 20:09:47Z). Forward deploy is safe because `dt-deploy` migrates before it restarts. **ROLLBACK IS NOT SAFE BY DEFAULT: restoring a pre-batch sha after this migration ran would re-list `cost_model` against an empty module and REFUSE BOOT.** The rollback migration therefore re-inserts the five rows, and **the rollback procedure runs it BEFORE the code rollback** — stated in the migration's own header and in `B_XSTOCK_FEE_CONTRACT_CHANGE_LIST.md` section 9.5.

**ARCHIVE.** These were database rows, not files: the authoritative restore is `drizzle/migrations/2026-09-11-b-xstock-fee-contract-rollback.sql`, which re-inserts all five with their original values and `updated_by`. The deleting statement is `2026-09-11-b-xstock-fee-contract.sql` P4. Git history is authoritative for the `b72-warmup.ts` line.

## F-G-2 OBJ-0 SHADOW ARM — removed 2026-09-14 by `B-PRICE-SIDE-BY-JOB` row `8a-P2` (P2-7)

**WHAT:** the second `evaluateTECExit` call in `active-execution-engine.checkExitConditions`, run under the namespaced trailing key `${position.id}:fg2bid` on `crypto_spot` only, plus its `metadata.fg2Shadow` / `fg2ShadowSkip` record and the `fg2ShadowEntered` / `fg2ShadowSkippedNoBook` cycle counters. **138 lines.**

**WHY — AND IT IS A CORRECTNESS REASON, NOT A TIDY-UP.** The arm compared the book **BID** against the live arm's **MID**. `8a-P2` makes the LIVE arm read the ladder bid ⇒ **the comparison becomes BID-AGAINST-BID, its DISCORDANT CELL COLLAPSES BY CONSTRUCTION, and F-G-2 pre-registers discordant `n=0` as INCONCLUSIVE-EXTEND and never PASS.** ⇒ **it could never resolve again.** Leaving it would have shipped an instrument that reads as running and can only ever return one verdict. *(Langston, Step-4 BLOCKER-4.)*
⚠️ **And the two bids were never the same object:** the live trigger walks the full ladder (book top **or** ticker sides); this arm was **book-only**. Post-`8a-P2` it would have been a **ladder-vs-book** comparison wearing a **bid-vs-mid** label.

**§9.5(a-ii) DELETION-TIME STATE-WRITE CENSUS — what it WROTE, and who READS each:**
| state written | surviving reader? |
|---|---|
| `active_open_positions.metadata.fg2Shadow` | **none in `server/`** — the close-time carry is KEPT for in-flight rows so a row opened pre-removal still closes cleanly |
| `metadata.fg2ShadowSkip` | none |
| `fg2ShadowEntered` / `fg2ShadowSkippedNoBook` | **the `EVAL_EXIT` log line only** — and they were left wired at first, printing permanent zeros on every cycle so a reader could not tell *no crypto position entered the arm* from *the arm does not exist* (`#546`). **Removed in the same batch; the slots now carry `noTriggerRefusals`.** |
| trailing state under `${id}:fg2bid` | `clearTrailingState` at close — now a no-op for a key nothing writes, left in place as harmless for in-flight rows |

✅ **KEPT DELIBERATELY: the `bookState` carry** — not part of this arm; the `P-8a` pre-audit row already specified keeping it.

**BLAST RADIUS:** `tsc` baseline 377/377 unchanged; full suite green (296/296 files, CI run `34823167983`). **Verified at the ref, not inferred:** `shadowEntered` survives at exactly ONE site under `server/` and it is a **comment**; on the live box the counter-schema partition reads **OLD-only 547 · NEW-only 0-overlap · BOTH 0**, last OLD emission `08:34:34Z`, **zero after**.

**ARCHIVE:** `1-system-manual/_archive/deleted-code/fg2-shadow-arm-aee.ts.removed` (non-compilable browse copy; git history is authoritative). **COMMIT:** the `8a-P2` Step-3 commit, deployed `7d4cdf5a8985facb06189216c2375f0e79f5bf64`.
⚠️ **F-G-2's OBJ-0 question is NOT answered by this removal — it is unanswerable by this instrument.** The transactable-booking leg is where it goes; see `3n.o` and the `F-G-2` record.

---

## 2026-09-19 — `ActivePortfolioManager.resetPortfolio()` — B-FEED-MISMATCH-FIX (`3n.u`) P3, CC-B

**WHAT:** the `resetPortfolio()` method on `server/services/active-portfolio-manager.ts` (stop the engine, then `closeAllPositions('portfolio_reset')`).
**WHY:** rule-18 disposition (5) — disconnected and stays disconnected. It was found while replacing `closeAllPositions`' direct-write implementation (the fifth close path) with a route through the canonical close; it was that method's only other caller and had none of its own.
**BLAST RADIUS, CENSUSED (tests excluded):** zero callers in `server/`, `client/`, `shared/` at the ref. ⚠️ **One more occurrence at whole-tree, named so a later grep is not read as a missed sweep:** `docs/current_state/screeners_export/backend/routes.ts:5941` — a docs export, not a live caller (Langston FINDING-5). State written: none of its own (it only called `stop()` and `closeAllPositions`, both kept). `tsc` baseline 377/377 unchanged after removal.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/active-portfolio-manager.resetPortfolio.20260919-B-FEED-MISMATCH-FIX.removed`. **COMMIT:** the `B-FEED-MISMATCH-FIX` Step-3 commit.
✅ **KEPT DELIBERATELY:** the operator `POST /active-engine/close-all` route and `closeAllPositions` itself — rule 18 applies to the implementation, not the affordance (Langston, Step 2).

---

### `expectancy_gates.target_floor_pct` — DELETED 2026-09-20 (`B-REACH-BASELINE-ADJUST`, row `3n.v`, commit `cb763da5a`, deployed `40f22a1bb`)
**WHAT IT WAS:** the per-class ROI floor the target-LIFT read — `target' = max(nativeTarget, entry × (1 + floorPct))`. Two DB rows (crypto / xStock, both 0.040, written 2026-06-20 by reorg-B2).
**WHY IT WENT:** the LIFT was removed at **reorg-B2.1 (`113e658c6`, 2026-06-21)** — *"never mutate a strategy's target"* — and the constant has **changed no price in the three months since.** Four call sites passed it into a function that had stopped reading it.
**CENSUS BEFORE THE CUT (rule 18 + §9.5(a-ii) — state-writes, not just callers):** the gate resolver's unconditional first read · its return-shape field · the normalizer's input type + docblock · three call sites (`signal-orchestrator`, `vts-runner`, `xstock_spot/eval-cycle`) · the `decision-provenance` resolved-set (inside the hashed triple) · the `b72-warmup` boot assertion list · one pinning unit test · the reorg-B2 migration's invariants.
⛔⛔ **THE STATE IT WROTE THAT SURVIVED THE CUT, AND THE REASON THIS ENTRY IS LONG: IT WAS LOAD-BEARING AS A *THROW*.** Read FIRST and unconditionally, **before** the strategy token is canonicalized, it — not `min_rr` — is what made an **unresolved asset class fail hard**. The `*_unknown_floor` rows DO carry a global `'*'` fallback, so deleting it alone would have converted a hard failure into a **silent permissive resolve** on the (unknown class × drifted token) pair — the §11 no-silent-fallback trap.
✅ **SO IT WAS REPLACED, NOT REMOVED:** the assertion moved to the per-class `min_rr` DEFAULT row, which has the same shape (per-class rows, no global `'*'`). **Mutation-proved** — removing the one line fails the pinning test — and the test fixture no longer seeds the deleted constant at all, so a resolver still reading it would fail every test in that file.
⚠️ **RESIDUAL, HOMED:** the replacement rests on a property of the DATA. One wildcard-`asset_class` `min_rr` row would match any key and defeat it, and that shape is live precedent twice over in the same constant family. Migration invariant (4b) refuses to apply while such a row exists; a unit test PINS the gap rather than closing it; **the durable resolver-side fix is `B-GATE-WILDCARD-REFUSE`, plan row `3n.v3`.**
⛔ **REVERT ORDER: SQL FIRST, THEN THE SHA.** Previous-sha code reads this constant unconditionally, so deploying the old code before running the rollback SQL throws on EVERY gate call, both classes, both lanes.
**ARCHIVE:** git history at `cb763da5a^`; rollback re-seeds both rows at 0.040 (`2026-09-21-b-reach-baseline-adjust-geometry-baseline-rollback.sql`, in git).

---

## 2026-09-26 — six dead rows in `server/markets/kraken-symbol-map.ts` — B-REST-SIDES-TO-CACHE (`3n.l`) OBJ-11, CC-C

**WHAT:** the static rows for `EOS/USD`, `ICX/USD`, `MATIC/USD`, `MKR/USD`, `REP/USD`, `WAVES/USD` (REST keys `EOSUSD`, `ICXUSD`, `MATICUSD`, `MKRUSD`, `REPUSD`, `WAVESUSD`).
**WHY:** rule 18, disposition (5). Kraken no longer lists any of the six REST pairs in `AssetPairs` (census 2026-09-26, 1,451 pairs; control `ADAUSD` present), so each row made `toKrakenRest` request a pair Kraken rejects. After the cut, `toKrakenRest` falls to the dynamic service and then returns `null` with its explicit warn (`kraken-symbol-resolver.ts:155`).
**BLAST RADIUS, CENSUSED (Langston Step-2 condition C4: persisted values, not only code):** **0 rows** for all six in `closed_trades`, `active_open_positions`, `vts_open_trades`, `exit_decision_archive`, `rtb_shadow_pool_members` (all time) and `signal_eval_archive` (7 days). Controls in the same queries: ADA/USD 1 closed trade; POL/USD 196 VTS trades, 13 exit-archive rows, 172 shadow-pool rows, 7,489 signal-archive rows. **MATIC was renamed POL:** POL/USD is live, traded and resolved dynamically (no static row, and its REST key `POLUSD` is its own primary), so the cut leaves no live pair unmapped. POL/USD is not added here.
⚠️ **LEFT, NAMED, so a later grep is not read as a missed sweep:** four other files keep their OWN hardcoded lists with these names and never read the map: `server/scripts/diagnostic-11.4G.ts:94`, `server/services/market-data.ts:76` (`'MATIC': 'MATICUSDT'`, USDT-quoted, a different object), `server/services/market-data/volume-classifier.ts:39,57` and `server/services/semantic-guardrail.ts:58`. **Home: `B-DEAD-PAIR-LISTS`, `PHASE_19_PLAN` row `3n.l-b`** (Langston split them out at Step 2).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/kraken-symbol-map.dead-rows-2026-09-26.ts.removed` (non-compilable browse copy; git history is authoritative). **COMMIT:** the `B-REST-SIDES-TO-CACHE` increment-1 Step-3 commit. **Mutation-proved:** restoring the MATIC row fails the increment-1 test 3.

---

## 2026-09-29 — the open-slots guardrail `max_open_positions` and everything that only served it — B-SIZING-DEC-RESTORE increment 2a (obj-4, `#698`), CC-C

**WHY:** Kyle's corrected `PAPER-RESET-3000` retires the open-slots guardrail. How many positions can be open is now DERIVED — `floor(100 / effectiveP)`, one function (`deriveSlotCount`) reading the sizer's own resolver (`resolveEffectivePositionPct`), so the count and the trade size cannot disagree. Plan and census: `Scope Files/B_SIZING_DEC_RESTORE_PRE_AUDIT.md` §14; Langston's ruling §14.4 (graded ref `a8b20eba9`).
**WHAT, and its disposition (rule 18, all (a) delete-on-the-spot):**
| deleted | where | note |
|---|---|---|
| columns `guardrails_v2.max_open_positions` (+ its `[1, 20]` CHECK) and `goals_presets.max_open_positions` | migration `2026-09-29-b-sizing-inc2a-retire-max-open-positions.sql` | rollback in git beside it restores columns, per-row values, CHECK and views |
| views `v_goals_active`, `v_guardrails_active`, `v_guardrails_compliance`, `v_guardrails_transitional` | same migration | they blocked the drop; **no code reads any of them** (grep `server`, `client`, `shared`, `scripts`: 0) |
| `module_constants` `guardrail_defaults.max_open_trades_default` = 5 | same migration | the module keeps its other row, so the boot zero-rows check (`b72-warmup.ts:187`) still passes |
| `checkMaxOpenTrades` + `getMaxOpenTradesDefault` (`trade-safety.ts`) and the `MAX_TRADES` result code | code | `checkMaxTotalExposure` is the pre-trade cap (§14.2 D2); the engine's promotion loops cap admissions by the derived count |
| RULE_002 and RULE_008 | `audit/coherency_rules.yaml` + `guardrail-policy.ts` + the rules tab | RULE_002 computed `positions × risk`, uncomputable once `positions` goes (§14.2 D7) |
| `server/core/criteria-limiter.ts` | whole file | no importers |
| `storage.selectGoalsPreset` | method + interface | no callers |
| `logSlotState` + `slotStateSnapshots` (`i1-trade-lifecycle-diagnostics.ts`) and the route field reading them | code | the writer had no callers, so the route always served an empty list |
| the chat command "set max open trades to N" (`intent-parser.ts`) | code | it fed `storage.updateTradingSettings`, whose implementation was purged in Phase 41F-L, so it could only fail |
| the `maxOpenPositions` actuation policy, numeric-normaliser key, config-update-service param, two inert strategy-settings literals | code | string lists and dead literals |
**BLAST RADIUS, CENSUSED (§9.5(a-ii) — state written AND its readers):** the type trap is the load-bearing point — `buildSettingsFromGuardrails` returns `TradingSettings`, which carries the LEGACY `trading_settings.max_open_trades`, so dropping the v2 column errored at ONE line while every `settings.maxOpenTrades` reader kept compiling. The census, not tsc, was the net: every reader now receives the derived value. `tsc` baseline 377 → 377 (one existing error's wording changed because the type it prints lost the field — re-synced, same error, same line). The fence `b-sizing-legacy-deletion-fence.test.ts` now fails CI if any deleted name returns to `server/` or `client/src` code, with a positive control that it can see the one place code still names the field on purpose (the PUT's `422 RETIRED_FIELD` refusal).
⚠️ **LEFT, NAMED, so a later grep is not read as a missed sweep:** `shared/schema.ts` LEGACY `guardrails` v1 `max_open_positions` and `trading_settings.max_open_trades`, — increment 2b's rule-18 census with `#1090` (§14.2 D5); the orchestrator route's other legacy field names are `#1090`'s too. The `execution_block_reason` database enum keeps `MAX_TRADES`: stored rows hold it and Postgres cannot drop an enum value in place. The VTS null-reason key `max_open_trades` is a NAME COLLISION, not this setting. `docs/current_state/screeners_export/` is a docs export, not live code. The `audit/` artifacts `transitional_view_guardrails_v1.sql`, `schema_guardrails_v2.sql`, `db_map.json`, `inputs.json`, `guardrails_inventory.csv` still describe the column and view: historical, referenced by nothing. `coherency_rules.yaml` MIG_003 (it queried the dropped view; nothing executes `migration_rules`) is removed in the same increment, and the orchestrator route's zod enum drops `maxOpenPositions` (second-reader finding R1, PRE_AUDIT §14.5).
**ARCHIVE:** `_archive/deleted-code/criteria-limiter.ts.20260929-B-SIZING-DEC-RESTORE.removed`, `storage.selectGoalsPreset.20260929-B-SIZING-DEC-RESTORE.removed`, `trade-safety.checkMaxOpenTrades.20260929-B-SIZING-DEC-RESTORE.removed` (non-compilable browse copies; git history is authoritative). **COMMIT:** the increment-2a Step-3 commit.
⛔ **REVERT ORDER: SQL FIRST, THEN THE SHA.** Pre-2a code reads `guardrails_v2.max_open_positions`, so deploying it before the rollback SQL leaves the engine's slot count unreadable and its promotion loops halted. ⛔ **2a DEPLOYS ONLY WITH 2b AND THE RESET, IN ONE WINDOW** (§14.4 D4; §14.6): with the `[1, 20]` CHECK gone, `p` = 0.5 would derive 200 slots until 2b's `p`-entry guard lands; and at today's `p` = 20 the derived 5 sits below the 8-deep book until the reset sets `p` = 5.
➕ **ALSO REMOVED IN 2a (Langston Step-4 #9):** the open-positions leg of `checkPortfolioHealth` (`active-portfolio-manager.ts`, `MAX_OPEN_POSITIONS = 10`: critical at 10, warning at 8), whose only reachable effect was to refuse a LIVE engine start with 10+ open. **The same function's `MAX_PORTFOLIO_EXPOSURE_PERCENT = 80` and `MAX_DRAWDOWN_PERCENT = 20` legs are the same class and go to increment 2b's rule-18 census as ONE item** (the 80% leg becomes reachable at go-live: p = 5 / e = 100 ⇒ 97% ≥ 80).

## 2026-09-29 — Portfolio Risk per Trade and everything that only served it — B-SIZING-DEC-RESTORE increment 2c (obj-3, Kyle's directive), CC-C

**WHY:** Kyle (2026-09-29): of Portfolio Risk per Trade and Max Position Percent, the one not used is removed, in paper AND live. Every paper trade has been sized by the exposure budget and the max-position % since 2026-08-07; the risk % sized nothing in paper, and the active engine's LIVE arm re-sized as `balance × risk% ÷ stop distance` — an UNBOUNDED sizer (200% of the balance at a 2% stop) with nothing after it re-checking exposure or max position (Langston J-1). ⚠️ **Corrected at the Step-4 fresh-reader round: that arm had NO live instance** — the active engine is only ever started in paper (`active-engine-service.ts`, `const mode = 'paper'`); live mode today opens through the legacy TradingEngine ($100 ÷ stop, Phase-21-gated, sprint row 79). It would have become live sizing at the Phase-21 live build. Plan: `B_SIZING_DEC_RESTORE_PRE_AUDIT.md` §17; ruling §17.4.
**WHAT, and its disposition (rule 18, all (a) delete-on-the-spot):**
| deleted | where | note |
|---|---|---|
| columns `guardrails_v2.portfolio_risk_per_trade_pct` (+ its 0.10-5.00 CHECK) and `goals_presets.portfolio_risk_per_trade_pct` | migration `2026-09-29-b-sizing-inc2c-retire-portfolio-risk.sql` | rollback in git beside it restores both columns, the CHECK, the default and every value (paper 1.95, live 4.00, 10 presets by id); **it must run BEFORE 2a's rollback** |
| the live engine's risk ÷ stop re-size and its `'4.0'` / `'1.50'` fallbacks; the never-passed `cycleContext` parameter | `active-execution-engine.ts` | every mode takes the fixed-notional quantity; an unsized signal is refused. `cycleContext` was never passed by the only caller, so every paper open audited a ZERO balance and ZERO risk (52 of 52 in 7 days) |
| `getRiskPercentageV2`, `calculateRiskAmount`, the deprecated `getRiskPercentage` and `buildSettingsFromModeLevel`, the builder's `riskPerTradePct` | `guardrail-settings.ts` | `bufferedTradeNotional` / `tradeNotional` (`active-position-sizing.ts`) is the one formula every remaining caller uses |
| RULE_001 (Risk ≤ 50% × KillSwitch) and RULE_006 (Portfolio Risk Range) | `audit/coherency_rules.yaml` + `guardrail-policy.ts` + the rules tab | they existed only for this field; **what is no longer bounded — one trade's worst-case loss against the kill switch — is `#1105`, Kyle's decision (sprint row 9a)** |
| `GuardrailPolicy.detectOverrideConflict` | code | 0 callers repo-wide. ⚠️ **Not code that only served this field** (Langston Step-4 condition 3): its paramMap covered three fields — the risk %, the cooldown and the kill switch. A clean rule-18 deletion found by the same census |
| `types/config.ts`: the field in `GuardrailsSchema`, `getPortfolioRiskPct`, `validateGuardrails` | code | **found by the Step-4 fresh-reader round** — outside the census's and the fence's server/ + client/src walk. The schema REQUIRED the field; `validateGuardrails` was imported by `routes.ts` and never called; the legacy-key map sent `riskPerTrade` to the retired name and now sends it to `maxPositionPercentPct`. The fence's obj-3 section now walks shared/, types/ and scripts/ too (mutation-proved) |
| `trade-safety.ts` `calculatePositionSize` | code | a risk-amount ÷ stop-distance sizer, 0 callers (the same-named method in `asset-capabilities.ts` is a different function); found by the same round |
| `server/services/config-update-service.ts` | whole file | 0 importers (control: `guardrail-settings` found in 3+ importers); it wrote the retired field. Was on 2d's list; moved here |
| `POST /api/guardrails/test` and `POST /api/test/simulate-loss` | `routes.ts` | Langston J-3 (delete, never stub). 0 callers in `client/` + `scripts/` (control: `guardrails-v2` found in 3 client files); one wrote a real trade row |
| the Portfolio Risk per Trade field on the Core Four panel, the config snapshot and its viewer, the state summary, the startup `[Audit]` lines, the lock-count list, the storage update merge, the sizing audit's `riskPct`, the e2e script's print | code | display and pass-through only |
**BLAST RADIUS, CENSUSED (§9.5(a-ii)):** a fresh reader's census at `e16c354c5` — 144 lines in 28 files, about half UNRELATED names (the VTS runner's own `riskPerTrade`, the legacy `trading_settings` columns, strategy parameters, AI-prompt placeholders); every reader of THIS field is listed in PRE_AUDIT §17.1 and each was changed or deleted. The sizer, goal feasibility and the validator each REFUSED without the field, so they changed in the same commit as the column. `PUT /api/guardrails-v2` answers a client still sending the field with **422 RETIRED_FIELD** (the 2a pattern).
⚠️ **LEFT, NAMED, so a later grep is not read as a missed sweep:** `shared/schema.ts`'s LEGACY `trading_settings.risk_per_trade` / `risk_per_trade_pct` (a different table) and the 24 never-set fields the settings builder's legacy type hides — `#1106` `B-SETTINGS-REAL-TYPE` (sprint row 9b); the dormant low-price-protection block in `trade-safety.ts` still names the retired helpers inside its comment — it has its own home (`#518`); the unrelated `riskPerTrade` names (VTS config, strategy params, AI prompts); the `audit/` folder's historical record — `schema_guardrails_v2.sql` (`:77`, `:94`, `:172` still declare the column and RULE_001/RULE_006 in SQL), `inputs.json`, `transitional_view_guardrails_v1.sql`, `process-scan.{js,mjs}`, `final-report.md`, `migration_checklist.md`, `README.md` — none loaded by the app (the one runtime file there, `coherency_rules.yaml`, is updated); and the old drizzle-kit output `migrations/0000_*.sql` + `meta/*_snapshot.json` (tooling only — deploys use `db:migrate`, never `db:push`) (Langston Step-4 condition 2).
**ARCHIVE:** (`calculatePositionSize` appended to `risk-helpers…removed`; the `types/config.ts` lines are three small blocks, kept by git history only) `_archive/deleted-code/config-update-service.ts.20260929-B-SIZING-DEC-RESTORE-2c.removed`, `routes-guardrails-test-endpoint.ts.…`, `routes-test-simulate-loss-endpoint.ts.…`, `risk-helpers.20260929-B-SIZING-DEC-RESTORE-2c.removed`.
⛔ **REVERT ORDER: 2c's rollback SQL first, then 2a's; then the code.** Pre-2c code declares the column in Drizzle, so its goal-preset reads fail against a table without it (the old query fails on the scratch DB after the forward — exercised).

## 2026-09-29 — the legacy sweep — B-SIZING-DEC-RESTORE increment 2d, CC-C
**WHY:** rule 18 on what increment 2's census found (PRE_AUDIT §18; Langston's Step-2 ruling §18.5). Every item below was read at the ref by a fresh reader and re-derived before it was cut; each had zero callers, or only callers that were themselves dead.
| deleted | where | note |
|---|---|---|
| `guardrailPolicy.getEffective` (+ the interface's `lpcp` block), `GET /guardrails-v2/effective`, `GET /analytics/guardrails-compliance`, `storage.getGuardrailsCompliance`, `coherency-status-widget.tsx` | `guardrail-policy.ts`, `routes.ts`, `storage.ts`, client | `#1089`: the function's two callers were an uncalled route and a report whose only widget had zero importers; no blocking path read the low-price values through it. ⚠️ **THE THREE LOW-PRICE VALUES SURVIVE IN THE DATABASE** (`guardrails_v2.low_price_*`); **`#518` still owns re-enabling or deleting the low-price protection** — this is not the guardrail being removed (Langston's P-1 condition) |
| `POST /orchestrator/updateGuardrail`, `orchestratorUpdateGuardrailSchema` + its type, the AI Transparency approve handler's `guardrail_update` branch | `routes.ts`, `shared/schema.ts`, client | `#1090`: none of its five field names is a `guardrails_v2` column; an approved call changed only `lastUpdatedBy` and replied "updated". **Measured: 0 `guardrail_update` rows in `ai_orchestrator_logs`** (5 other categories, 15,607 rows). The `goal_update` / `strategy_update` siblings are UNAUDITED and untouched |
| `aj18-diagnostic-runner.ts`, `aj18-rtb-diagnostic.ts`, the 5 `/diagnostics/aj18/*` routes, the engine's 3 calls (start, open, close) | `server/services/`, `routes.ts`, `active-execution-engine.ts` | **§9.5(a-ii) state-write census:** the rtb diagnostic kept its state IN MEMORY only (no fs/db write in the file; the runner's file writes, which the same search finds, ran only inside a session nothing started); its readers were the runner's routes, which nothing called. `#664` dissolves. A boot-clean check follows the deploy (Langston F3). AJ16, AJ17, AJ19 are separate modules and stay |
| `POST /test/attempt-trade` | `routes.ts` | zero callers; it called `checkGuardrailRisk` with its arguments in the wrong order. With 2c's two, the third dead test route |
| the M5E validation harness (`m5e-validation-service.ts`) and its 5 `/api/vts/validation/*m5e*` routes | `server/services/`, `server/routes/vts.ts` | **ARMED, NOT DEAD (Langston):** its paper phase called `disablePassiveLearning()` then `startActiveEngine('m5e-validation', { startingBalance: 827 })`. Zero client/script callers; its verdict fed only a markdown/CSV writer; one criterion was a constant pass. ⚠️ **The M5D harness beside it (`m5d-validation-service.ts`, `/validation/run-m5d`) was NOT audited and is untouched** — named so a later grep is not read as a missed sweep |
| the clamp-bind stream: `recordSizingClampSample`, `getSizingClampSamples`, `getSizingClampProof`, `SIZING_BIND_THRESHOLD`, the sample buffer, its summary fields and reset line; the sizer's `wasClamped` and `effectiveRiskFractionRatio`; the engine's recorder | `rtb-metrics-service.ts`, `active-position-sizing.ts`, `active-execution-engine.ts` | **Langston's Step-2 BLOCKER:** the ratio was identically `0.97 × correlationScale`, so `bound` was an indicator on `getScalingFactor`, not on any clamp; `wasClamped` was a constant `false`. `#399` told; the respec is `#1110` `B-CLAMP-ESTIMAND-RESPEC`, sprint row 9e |
**CHANGED, NOT DELETED (recorded here because each removes a silent fallback):** the live symbol cooldown reads `closed_trades` like paper (`#1094`); a signal without a valid class stamp is REFUSED at execution entry and the RTB writer rejects an invalid stamp (`#1096`); the per-underlying cap's three `?? false / ?? true / ?? 2` fallbacks are gone and both callers REFUSE on a missing row or a failed lookup, under distinct reasons (P-9).
⚠️ **LEFT, NAMED, so a later grep is not read as a missed sweep:** the SIGNAL-side `?? safeResolveAssetClass` ladders in `active-execution-engine.ts` (promotion `:~4540`, `:~4620`, and the open path's class reads) — made unreachable for a stamp-missing signal by the refusal, deliberately NOT deleted (Langston: they interleave line-by-line with POSITION-side ladders that read `position.assetClass` off a DB row, a different object, and a range deletion would cut both); `ready_to_buy_service.ts:~2127` (the blocked-signal log's class) likewise; `low-priced-protection-card.tsx` (0 importers, `#518`'s); the M5D harness (unaudited — now placed: `B-M5D-HARNESS-CENSUS`, plan row 9g, `#1112`); AJ16 / AJ17 / AJ19; **`docs/current_state/screeners_export/backend/routes.ts`** — an inert documentation SNAPSHOT that still carries `/orchestrator/updateGuardrail`, `/test/attempt-trade` and `getGuardrailsCompliance` (3 lines at the ref); it is not compiled or served, so a grep hit there is not a missed sweep (Langston Step-4 nit c).
**ARCHIVE:** `_archive/deleted-code/` — `aj18-diagnostic-runner.ts…`, `aj18-rtb-diagnostic.ts…`, `routes-aj18-diagnostic-endpoints.ts…`, `guardrail-effective-and-compliance.ts…`, `orchestrator-update-guardrail.ts…`, `routes-test-attempt-trade-endpoint.ts…`, `m5e-validation-harness.ts…`, `clamp-bind-stream.ts…` (all `.20260929-B-SIZING-DEC-RESTORE-2d.removed`).

## 2026-09-30 — increment 2e — B-SIZING-DEC-RESTORE, CC-C (Kyle's directives of 2026-09-30; PRE_AUDIT §19-§20.5; Langston Step 2 PROCEED 00:23Z)
| what | why | disposition | blast-radius verification |
|---|---|---|---|
| the engine's FALLBACK sizer (`processSignal`'s B6 `else` branch, `[B6][FALLBACK_SIZING]` / `[B6][FALLBACK_SIZED]`) | Kyle: *"There should not be a backup sizing path."* 0 `FALLBACK_SIZING` against 942 `TRUST_SIZED` in a measured 12.2 h window of staging stdout, 2026-09-29T13:37:47Z → 09-30T01:50:21Z (Langston, Step-4 A1 — a bound on the rate, not proof it could never fire) | replaced IN PLACE by a refusal (`SIZING_INVALID`, one alert per engine session) on the same two-field test (Langston condition 5) | one engine `processSignal` caller (the RTB promotion, always pre-sized); the intent-executor paper leg went with Pe8. State written: `signalAny.quantity/estimatedValue/preComputedNotional`, the same three the main arm writes |
| the per-underlying cap's A/B universe split (`b67_3_universe_split_active` read, the `control_cohort` branch, `cohort` on the decision and its log token) + the row | Kyle: split OFF — the rule covers every coin; the A/B never produced a data point | (4) connected → REMOVED; migration `2026-09-30-b-sizing-inc2e-retire-split-and-pattern-cap.sql` | readers of the decision's `cohort`: none outside the module (census 2026-09-30) |
| the pattern-list size cap: `resolveEffectivePositionPct`'s pattern branch, the two `MAX_POSITION_PCT` getters, `PatternPoolGuardrails.MAX_POSITION_PCT`, the diagnostics route field, the two `pattern_pool_gates.pattern_max_position_pct` rows | Kyle: OFF, so it cannot bind if the max position % is raised | (4) connected → REMOVED (same migration) | one live reader (the resolver); tests re-pointed or retired per Langston condition 1 |
| the three `@deprecated` `XSTOCK_SPOT_PATTERN_*` shim exports | a Phase-16 removal shim with zero importers, touched by Pe5 | (5) disconnected → DELETED (rule 18) | read only by their own back-compat tests, retired with them |
| the correlation shrink in the sizer (`getScalingFactor` call + the `correlationScale < 1` block) | Langston §20.4 J1b: identically 1, and dollar weights against a 2.5 cap would latch 0.25× after a restart with open positions — Kyle kept it only if justified; it is not | (4) connected → REMOVED from the sizer | ⚠️ LEFT, NAMED: `risk-concentration.ts` `getScalingFactor` has **zero live callers** now — (5) disconnected, STAYS disconnected pending `B-CONCENTRATION-SCORE-UNITS` (plan row 135b), not fenced (condition 3). `isCorrelatedExposure` (a block) STAYS |
| the AI chat's ACTION path: `server/services/intent-executor.ts`; the seven `/api/intent/*` routes (`execute`, `audit`, `approve`, `reject`, `dismiss`, `clear`, `cleanup-ghosts`); `client/src/components/ai/ApprovalPrompt.tsx`; `client/src/components/ai/InteractiveNotification.tsx` (incl. `SafeInteractiveNotification`) | Kyle: *"removed and deleted with finality"*. Its paper leg built `new ActivePortfolioManager(userId)` against `constructor(mode, userId?)` and planted a mis-moded manager in the paper slot — a reachable rogue-engine path, not dead-code hygiene | executor + routes: (4) connected → REMOVED; components: (5) disconnected → DELETED | the components are mounted nowhere (self-references only); `intentExecutor` had exactly two callers, both HTTP; the approval routes called `storage.getPendingApprovals`/`updateApprovalStatus`, which do not exist (5 + 5 baselined tsc errors, synced out); 0 calls in ~13 days of staging access logs (Langston, per-file controls) |
| 2b's `p >= 1` floor migration + its rollback | Kyle: no limit on the max position %. Never applied anywhere | WITHDRAWN before deploy (not reversed by a third migration — Langston Pe1); RULE_012 back to `0 < p <= 100` | the reset script's precondition now checks increment 1's range instead |

**ARCHIVE:** `_archive/deleted-code/` — `intent-executor.ts…`, `ApprovalPrompt.tsx…`, `InteractiveNotification.tsx…`, `routes-intent-and-approval-endpoints.ts…` (all `.20260930-B-SIZING-DEC-RESTORE-2e.removed`). The code-only removals (fallback branch, split, pattern cap, correlation block) live in git history at the 2e commit.
**LEFT, NAMED, so a later grep is not read as a missed sweep:** `getScalingFactor` (row 135b); `assignCohortHash` and the seven `pairIdHash` writers — the `pair_id_hash` column is KEEP-AS-DATA (J2; readers are the CSV export and a client pass-through); `PORTFOLIO_RISK` in the block-reason enum types and `shared/schema.ts`'s pg enum (historical rows may hold it; only the AJ8 display list dropped it); the rest of the AI chat (`B-AI-CHAT-REMOVAL`, after-live list); `scripts/classify-baseline.mjs` no longer names `intent-executor` (swept).

## 2026-09-30 — `B-PRICE-SIDE-BY-JOB` row `8a-P4c` increment 2 (X0), CC-C (plan §C2; Langston Step 2 PROCEED 01:31Z, conditions C3/C4 + NIT-6)
| what | why | disposition | blast-radius verification |
|---|---|---|---|
| the real VTS lane's `bid`/`ask` on each xStock price entry (`parseFloat(side) \|\| 0`) + the fields on its type | a missing side fabricated as ZERO — a SELL comparator on it would fire every stop. Taxonomy outcome 1, latent defect | (5) disconnected → DELETED, type-enforced | census (plan §C2 E1, re-derived by Langston at `7fc76ca43`): the only reader of the entry is the lookup helper's one caller, which reads `.price`; sides are read from `rawQuote` (null, never zero) |
| the crypto `bid`/`ask` projection in the same helper's return | faithful values with the stamp dropped — contradicts the file's own invariant that crypto touch readers read fresh from the cache (`8a-P3` r3 FINDING-2). Outcome 3, legacy | (5) disconnected → DELETED; the helper returns the price only | same caller, `.price` only; the crypto touch path reads `VTS_CRYPTO_TOUCH_READERS`, untouched |

**ARCHIVE:** none owed — no file is removed; the fields live in git history at the increment-2 commit. **Fence:** `server/tests/unit/b-price-side-8a-p4c-x0-fence.test.ts`.

**2e — WHAT THE Pe8 FENCE CANNOT SEE, LISTED SO A LATER GREP IS NOT READ AS A MISSED SWEEP (Langston gate-B CONDITION-3):** the fence walks `server/`, `client/src`, `shared/`, `types/`, `scripts/` only (corrected: `shared/` was missing from this line — Langston). Outside it, and left on purpose: `docs/current_state/screeners_export/backend/routes.ts` (a docs snapshot holding all seven routes and an `import('./services/intent-executor')` — uncompiled, `tsconfig.include` is `client/src`/`shared`/`server`); `.baseline-userid-files.txt:61` and its seven siblings of the same class — `audit/userId_inventory_raw.txt`, `audit/userId_inventory_ts.txt`, `audit_userid_refs.txt`, `diagnostics/userid_refs.txt`, `diagnostics/userid_refs_source.txt`, `diagnostics/external-pack/userid_refs_source.txt`, `diagnostics/external-pack-v2/userid_refs_source.txt` (dated userId-reference dumps that list the deleted file; zero readers); `diagnostics/external-pack-v2/proofs/phase2f_route_manifest.json` (lists the seven routes — a dated proof, kept as history). The fence's component pattern now names BOTH exports, `(Safe)?InteractiveNotification` (CONDITION-2).

## 2026-09-30 — the sprint-plan generators `plan_doc.py`, `sort.py`, `order.py` and `push_keys.json` — B-PLAN-CURRENCY-CHECK (OBJ-5, sprint row 1), CC-A

**WHY:** rule 18, Langston's Step-1 ruling Q4 (2026-09-29T22:34Z): *"DELETE, don't de-fang … a deleted script cannot be re-armed by restoring a line."* Both documents these scripts generated — the sprint plan `1-system-manual/SPRINT_TO_LIVE_PLAN.md` and the after-live list `Claude Comms and Packages/Scope Files/PRE_LIVE_SPRINT.md` — are hand-maintained since 2026-09-29, so a re-run silently drops every hand edit made since (measured: a re-run at `9d80cd991` would have changed 53 of the plan's 368 lines, 62 of 374 at `d4a2679c4`). `order.py`'s coverage assertion compared two frozen artifacts (its own `WAVES` and `push_keys.json`): it passed "ordered 198 of 198" while the governed plan held 218 rows — Langston: *"a green `order.py` run is no longer evidence the plan is complete, and nobody may cite it as one."* Its purpose (the plan covers the ledger) passes to the weekly census (OBJ-3), and its S2 invariant (every "after X" names an earlier item) is reconnected as census list (e), against the governed plan. Both governed paths were hard-coded into NEW Claude's clone, so a run from ANY folder wrote there (the DL-A0 incident, below).
**WHAT, and its disposition (rule 18, (a) delete-on-the-spot):**
| deleted | where | note |
|---|---|---|
| `plan_doc.py` (144 lines, 9 commits `d675900d4` → `07c806722`) | `scripts/inventory/` | wrote the sprint plan: `DEST` at `:8`, into NEW Claude's clone; the write at `:143`. Imported `order.py` (`:6`), `clusters.py` (`:10`); read `sort_sheet.json` (`:7`), `push_keys.json` (`:132`) |
| `sort.py` (183 lines, 8 commits `5106aa9a9` → `4f3668af2`) | `scripts/inventory/` | wrote the after-list: `DEST` at `:8`, into NEW Claude's clone; the write at `:181`; also wrote `push_keys.json` into its own folder (`:7`/`:116`). Imported `order.py` (`:138`); read `sort_sheet.json`, `decisions.json`, `kyle_decisions.json` (`:9-11`). The instrument of `PRE_LIVE_SPRINT.md`'s 2026-09-28 category table |
| `order.py` (251 lines, 14 commits `e7d4bc530` → `142c77b68`) | `scripts/inventory/` | the working order (`WAVES`) plus the coverage and S2 assertions (`:231-251`). With both importers gone and its assertion retired it had no reader; its `WAVES` would have been a third frozen copy of the order. The key-to-row mapping it carried is preserved in `B_PLAN_CURRENCY_CHECK_PRE_AUDIT.md` DL-A4, and every plan note that named a key was rewritten to `after row N` first (`e8b7b65f6`) |
| `push_keys.json` (198 keys, 6 commits `e7d4bc530` → `ebf3e3bfc`) | `scripts/inventory/` | one writer (`sort.py:116`), two readers (`order.py:232`, `plan_doc.py:132`) — all three deleted here |
**BLAST RADIUS, CENSUSED (§9.5(a-ii) — entry points first, then state written AND its readers):** nothing runs these files automatically. Each search was shown with a known positive (pre-audit §5.3.a, DL-A1): Windows Task Scheduler 0 of 407 (control: the Drive-backup task); Claude scheduled tasks 0 of 13 (control: FEATURE_WATCH); staging cron 0 of 63 + systemd 0 (control: `governance-checker.timer`); Helsinki cron 0 of 37 + systemd 0 (control: `dt-push-notice.sh`, `langston-size-watch.timer`); `ci.yml`, `package.json`, hooks and settings 0 (control: `guard-bare-commit`); Langston's auto-loaded files 0. The only programmatic links are internal: `order.py`'s two importers and `push_keys.json`'s one writer and two readers, all deleted together. **State written:** the two governed documents, which after this commit have no code writer and no code reader (the governance checker reads the plan once OBJ-1 is enabled), and `push_keys.json`, deleted. **Reach limit, stated:** OBJ-5's check (2) is on the OBJECT and is a CLASSIFICATION (Langston, Group 3 build rulings, 2026-09-30T05:56:19Z; scope §10k): every hit of the two governed paths is classed by a predicate printed at run time — RECORD = a markdown file, EXECUTABLE = every other file type — and the check asserts that no EXECUTABLE file references them at the ref, with the RECORD class (this batch's own markdown records, which quote the paths to document the deletion) enumerated with its ref. It does not claim the paths are absent from every file, and it does not claim that no script writes into another session's clone; eight still point there (below). No check at a git ref can see copies in a laptop's temp folders (below).
**THE MEASURED INSTANCE (DL-A0, 2026-09-30):** while measuring the regeneration delta, CC-A's Step-2 audit ran a scratch copy of `plan_doc.py` whose path rewrite failed. It wrote twice into NEW Claude's working-tree sprint plan at 01:22:17 +02:00, replacing it with the generator's output: 34 insertions and 59 deletions against that clone's HEAD `2a7934768`, the 20 lettered rows among the losses. Nothing was committed or pushed. It was restored losslessly with `git checkout` (transcript-verified: no NEW Claude edit to that file after its last push) and NEW Claude was told (pre-audit §2, P1). Also disclosed: a transient `/tmp/.x_cron` on both servers, created and removed in the same command during the cron census (read-only listings; nothing installed).
**A BANNER WORDING CHANGED WITH THIS COMMIT, RECORDED ON ITS MERITS:** `PRE_LIVE_SPRINT.md`'s hand-maintained banner said *"Making the scripts refuse to write is sprint row 1c"*; it now says the scripts must take their repo root from the environment and **fail closed** when it is unset. Langston approved the change on its merits: "fail closed" is accurate to `#1119`'s obligation (a repo root from the environment that fails closed when unset), and "refuse to write" was a loose paraphrase. It was NOT changed to make a check pass.
**THE WORKING ORDER'S GATE IS NOT LOST (recorded here for the next commit, which removes `PRE_LIVE_SPRINT.md`'s working order and with it that file's old Wave 0 GATE heading):** the GATE content lives on as the GATE sentence of the sprint plan's Wave 0 heading — `### Wave 0 — NOW — urgent, cheap, or already in flight` in `1-system-manual/SPRINT_TO_LIVE_PLAN.md` §4 — in form (c): no sha, no holder, no date, citing the current `deploy-hold` row(s) in `GOVERNANCE_EXCEPTIONS.md` by name. The values the old heading carried are carried by that `deploy-hold` row.
⚠️ **LEFT, NAMED, so a later grep is not read as a missed sweep:**
- **Eight scripts still hard-code a path into NEW Claude's clone** (census at `c6751f5b3`, re-run unchanged at this commit's parent; Langston re-derived it at `194477a1c`). Two WRITE governed files: `draft.py` (`DEST` → `PRE_LIVE_INVENTORY_DRAFT.md`) and `render.py` (`DEST` → `PRE_LIVE_INVENTORY_WORKING.md`). Five READ from it: `dup_sweep.py` (`REPO`), `inventory.py` (`R`), `issues_deep.py` (`R`), `plan_tables.py` (reads `PHASE_19_PLAN.md`) and `unify.py` (`R`). One reads the environment but falls back: `status_pass.py` (`DT_REPO`, default NEW Claude's clone). **Home: `B-INVENTORY-SCRIPT-ROOT-REDIRECT` (`#1119`), CC-A, sprint row 1c, after row 1** — every script takes its repo root from the environment and fails closed when unset (Langston §10f Q34: a redirect, not a deletion; this deletion does not discharge it). The ROOT-only hits outside `scripts/inventory/` — `scripts/check-tsc-baseline.mjs`, `comms-infra/laptop/crew-status.py` and `server/tests/unit/b-tsc-baseline-fix.test.ts`, which name NEW Claude's clone root but neither governed path — belong with this census, not with OBJ-5's check (2) (Langston, 2026-09-30T05:56:19Z).
- **Seven scripts write into NEW Claude's old session scratchpad `0fe1c46a…`:** `bucket_rules.py` (`items_v3.json`), `cluster.py` (`inventory_clustered.json`), `decide.py` (`decisions.json`), `inventory.py`, `issues_deep.py`, `unify.py` and `plan_tables.py`. Three of them write the inputs `draft.py`/`render.py` republish (`items_v3.json`, `decisions.json`, `inventory_clustered.json`). `sheet.py` reads the same folder and writes nothing. Same home, `#1119`.
- **Three data files lose their only code reader and STAY (Langston §10f Q23):**
  - `clusters.py` is DATA (4,372 B): the provenance of the plan §6 owner groups this batch reconciled. Its only importer was `plan_doc.py:10`. *(`c28606e63`'s message says "clusters.py asserts every push item is placed once"; it contains no assert. The assertion was `order.py`'s, deleted here.)*
  - `sort_sheet.json` is a hand-made input with no reader and no writer (its readers were `plan_doc.py:7` and `sort.py:9`).
  - `kyle_decisions.json` is the live register of Kyle's decisions: it is cited by `B_ARCHIVE_RETENTION_SIZING_COMPLETION_REPORT.md`, `RUNNING_ISSUES` `#698` amendment 3 and `#1079` amendment 1, and `B_SIZING_DEC_RESTORE_SCOPE.md`. Its only code reader was `sort.py:11`, which read it into a variable never used. It is misplaced, and it moves to a governed home in `B-INVENTORY-SCRIPT-ROOT-REDIRECT` (`#1119`, §9.4 disposition 2).
- Nothing else in `scripts/inventory/` was touched (Langston §10c Q4): `decisions.json`, `items_v3.json`, `manual_extra.json` and `manual_keys.json` remain, with the scripts above. **19 of 23 files survive.**
- **Off-repo residue, measured on 2026-09-30 in this laptop's session temp folders only — not visible to any check at a git ref:**
  - CC-A deleted the **14** copies of `plan_doc.py`/`sort.py` in its own scratchpad that still carried the unredirected paths. It never ran them. The earlier figure of 13 was a count taken at the round-3 census, before the 14th (`recut_reader/plan_doc.py`) existed.
  - Infra Claude holds 4, and was told with the paths.
  - 14 copies of `draft.py`/`render.py` remain: 8 in CC-A's scratchpad, 4 in Infra's, and 2 in NEW Claude's `0fe1c46a…`, which is out of CC-A's reach.
  - This class is NOT claimed cleared (Langston §10f R3-Q5; see `#979` / `B-SHARED-TMP-ISOLATION`).
- **Prose that names the four, kept as history:**
  - `BATCH_CATALOG.md` (the B-GOV-REPORTING row)
  - `B_GOV_REPORTING_SCOPE.md`
  - `B_SIZING_DEC_RESTORE_PRE_AUDIT.md` (records CC-C's `order.py` edit at `142c77b68`; the plan row it mirrored carries the text)
  - `RUNNING_ISSUES` `#1119`
  - this batch's scope, pre-audit, re-cut and Langston design asks
  - `token-watch/budget.py:18` is an unrelated match (`tests/test_shed_order.py`)
  - NEW Claude's memory file (`MEMORY_CC_B.md`) still describes the generators. That is their file, and they have been told.
- `PRE_LIVE_SPRINT.md`'s category table (56/32/19/13/27/48/3 = 198) can no longer be recounted: the per-item tags it came from were in the working order that `sort.py` generated, and OBJ-6 removes it in the next commit. It stays as a dated **2026-09-28 snapshot**, labelled with its population and pointing at the `sort.py` archive copy below (Langston §10f Q21); the file's header figure "In the sprint: 198" carries the same snapshot label.
**ARCHIVE:** `_archive/deleted-code/plan_doc.py.20260930-B-PLAN-CURRENCY-CHECK.removed`, `sort.py.…`, `order.py.…`, `push_keys.json.…` (all `.20260930-B-PLAN-CURRENCY-CHECK.removed`). Each blob is byte-identical to the file at the deletion commit's parent (moved with `git mv`; OBJ-5 check (4) prints the `git hash-object` values). Git history is authoritative.
**COMMIT:** the `B-PLAN-CURRENCY-CHECK` Step-3 Group 3 deletion commit (commit 3b; the commit that adds this entry).

## 2026-09-30 — `B-PRICE-SIDE-BY-JOB` row `8a-P4c` increment 3 (3a-ii + 3b), CC-C (plan §C3.8-§C3.13; Langston Step 4 approved 3a-ii r3 at `2d42ad42a`, 3b r2 at `f02e5190f`)
| what | why | disposition | blast-radius verification |
|---|---|---|---|
| `composeBookedFriction` (`server/core/math/cost-model.ts`) — F-G-2 OBJ-5b's booked round-trip friction: both fees + 2×slippage + the FULL spread | charged the full spread on the premise that both legs are mid-priced; since `8a-P3`/`8a-P4c` a leg booked on its own side has already paid its half. Replaced by the per-leg composer `composeVtsLegFriction` in `server/core/trading/vts-friction.ts` (`#1118`). Taxonomy outcome 3, legacy | (4) connected → DELETED at `eea2dca65` (3a-ii) | zero production callers after the per-leg rule (the three VTS write paths moved to `composeVtsLegFriction`); the one test caller re-pointed (`b-xstock-fee-contract-signed-fees.test.ts:88`); a fence asserts the name is gone from `vts-runner.ts` (`b-price-side-8a-p4c-inc3-friction.test.ts:255`). Remaining hits of the name are comments and tests that record the deletion |
| `server/utils/data-freshness.ts` (`isPairDataFresh` and its own cache) + its test `server/tests/unit/b79-0a-data-freshness.test.ts` | the per-pair freshness gate B-NEW-34 replaced with local OHLC history; it wrote only its own cache and had zero production importers. Outcome 3, legacy | (5) disconnected → DELETED at `e8df4c03c` (3b, P7a-dead) | census: zero `data-freshness`/`isPairDataFresh` references under `server client shared scripts` outside comments and the fence; the same grep returned hits for both terms, so the zero is positive-controlled (re-derived by Langston at `82b7ddb50`). State written: only its own in-module cache, no surviving reader. Fence: `b-price-side-8a-p4c-inc3b-entries.test.ts:90-93` |

**ARCHIVE:** `_archive/deleted-code/cost-model.composeBookedFriction.20260930-8a-P4c.ts.removed`, `data-freshness.20260930-8a-P4c.ts.removed`, `b79-0a-data-freshness.test.20260930-8a-P4c.ts.removed`. Git history is authoritative.
**LEFT, NAMED:** the comment at `server/asset_classes/xstock_spot/scanner.ts:16` naming `isPairDataFresh` as history of the scanner's step 3, and the notes at `cost-model.ts:169` and `vts-friction.ts:5` recording the friction change — kept as provenance.
**COMMIT:** the commit that adds this entry, after the increment-3 merge `6eaac010d`.

## 2026-09-30 — the wake watcher's `langston-alert-invokes.log` source and its filter branch — B-TOKEN-BURN-CUT (#1127, sprint row 1h), CC-A
**WHAT:** (1) `/var/log/langston-alert-invokes.log` removed from the wake watcher's source list (the arm command's `tail -F` list; the new follower is given two sources). (2) The `elif "langston-alert-invokes" in cur:` branch of `comms-infra/laptop/cc-wake-filter.py` — a bare `pass`.
**WHY:** the file has had no writer since the Discord cutover (`#333`): 0 bytes, mtime 2026-06-28 (measured by CC-A and re-derived by Langston 2026-09-30); its writer `langston-alert-handler.sh` has no live copy and nothing calls it (`#1054`, established by Infra Claude). The branch already did nothing: B-ALERT-PROTOCOL (`#340`) made alert wakes OWNER-ROUTED through the `[[ALERT .. owner=X ..]]` marker in Langston's Discord triage, and REMOVED the old broadcast "invoke DONE → every session" wake because it flooded both sessions on a backlog clear (Kyle caught it 2026-06-24). ⛔ **Do not re-add a broadcast alert wake on this file or any other — that reasoning is why it went.** Disposition (5) under `workflow-01-scope` 1.b: disconnected, stays disconnected.
**BLAST RADIUS:** the filter's other branches read `cur` only for `cc-wake.log` and `cc-discord-inbox`/`cc-bridge-inbox`; the removed branch wrote no state; nothing reads it. `scripts/analysis/test-wake-filter-cuts.py` (22 cases) passes before and after. Prose that called the file the live alert record is swept in the arm-instruction switch (pre-audit §4 C9 list); two inventory artifacts (`PRE_LIVE_INVENTORY_WORKING.md:93`, `scripts/inventory/items_v3.json:2799`) describe the DEFECT (the file is 0 bytes), not the file as live, and are left as they stand. `/etc/logrotate.d/langston-alert-invokes` on Helsinki rotates the dead file — handed to Infra Claude.
**ARCHIVE:** no file removed — a branch inside a kept file; git history is authoritative.
**COMMIT:** the `B-TOKEN-BURN-CUT` Step-3 code commit (the commit that adds this entry).


## 2026-10-01 — the unregistered per-session heartbeat `wake-watcher-heartbeat-cc-a` — B-TOKEN-BURN-CUT (#1127, sprint row 1h), CC-A
**WHAT:** `comms-infra/laptop/scheduled-tasks/wake-watcher-heartbeat-cc-a/SKILL.md` and its laptop copy `~/.claude/scheduled-tasks/wake-watcher-heartbeat-cc-a/SKILL.md` (byte-identical, CR-stripped, compared before removal).
**WHY:** a pre-shared-heartbeat task that is NOT registered (absent from the app's scheduled-task list, read 2026-10-01 ~21:55Z; `RUNNING_ISSUES` line 7628 already recorded it "exists and has NEVER RUN", and the 2026-09-29 registry read at line 9478 found no per-session heartbeat). Its text describes exactly the hourly wake this batch removed ("wake the CC-A session so it can re-verify + re-arm"), and it reads alerts with `tail -20`, the method banned after `#980`. Left on disk, it is a ready-made way to re-introduce both. The live heartbeat is the shared `wake-watcher-heartbeat`, unchanged in role. Disposition (5): disconnected, stays disconnected.
**BLAST RADIUS:** `git grep wake-watcher-heartbeat-cc-a` at the ref returns only history (issue entries, change lists, the B-WAKE-QUIET scope, the feature-watch ledger, CC-A's memory); no runtime reader; the task was never scheduled, so no run stops.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/wake-watcher-heartbeat-cc-a.SKILL.20261001-B-TOKEN-BURN-CUT.md.removed`.
**COMMIT:** the `B-TOKEN-BURN-CUT` Step-10 governance commit that adds this entry.

## 2026-10-04 — the two Helsinki staging password files `/etc/langston/staging.env` and `/etc/coltrane/staging.env` — B-CREDENTIALS-PRIVATE-REPO (OBJ-1, #1023), CC-INFRA
**WHAT:** both root `0600`, 53 B, last written 2026-09-09; each held `STAGING_USER=testuser123` and a password the old `agent-staging-session` read to log the agents' browsers in to staging.
**WHY:** OBJ-1 replaces password logins with a token minted on staging by `dt-api mint` through the forced-command `dtmint` key; the installed `agent-staging-session` (the reviewed `8e165d1d6` blob) reads neither file — its one mention of the paths is the header comment saying it used to (`agent-staging-session:17`). The value they hold is also dead since Kyle's OBJ-0 rotation (2026-09-29), and the crew password was set anew by the setter on 2026-10-04 11:40Z, held only by `dtapi`.
**BLAST RADIUS:** after the move, `agent-staging-session --check` = SESSION OK for both coltrane and langston; the mint already ran under the new script at 11:41:52Z as the unit (`Result=success`); `dt-install-drift` on Helsinki PASS.
**ARCHIVE:** MOVED, not deleted — `/root/b-cred-rollback-20261004T114140Z/etc-langston/staging.env` and `…/etc-coltrane/staging.env` on Helsinki (root `0700` dir), beside the pre-install `agent-staging-session` + its units.
**COMMIT:** the `B-CREDENTIALS-PRIVATE-REPO` Step-6 record commit that adds this entry.

## 2026-10-06 — the paper size band (P4 / obj-14) and its log reader — B-SIZING-DEC-RESTORE increment 3 r6, CC-C (Kyle: "Please remove the trade size alert")
**WHAT:** `server/services/paper-size-band.ts` (the band verdict, the alert and its dedupe key), its boot fail-hard (`server/index.ts`), its engine-start hook (`server/services/active-engine-service.ts`), its paper close hook (`server/services/active-execution-engine.ts`), its `b72-warmup.ts` entry, `drizzle/migrations/2026-09-29-b-sizing-inc3-paper-size-band.sql` + its rollback + the `MANIFEST.txt` line, and `server/scripts/lib/app-log-reader.ts`.
**WHY:** the band alerted when the dollar size of a normal paper trade left a range ($140-150, then $38-41) so the position % could be nudged by hand. Kyle's goal is now 20 slots, which the 5% position size gives at any balance, so the band watched a number nobody wants held (2026-10-06). The log reader existed only so the reset script could read the band's start-up line.
**BLAST RADIUS:** none of it was ever deployed — staging held no `paper_size_band` rows and no inc3 entry in `_migrations` (read 2026-10-06 ~11:30Z). `git grep` for `paper-size-band|paper_size_band|PaperSizeBand|app-log-reader` outside documents and the archive returns only the unit test that proves the removal (`b-sizing-inc3-reset-and-band.test.ts` §6). The daily-loss hook beside the close hook is untouched (the same test's control). Writes removed: one alert row per band breach, written only by the removed module — no surviving reader.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/{paper-size-band.ts,app-log-reader.ts,2026-09-29-b-sizing-inc3-paper-size-band.sql,2026-09-29-b-sizing-inc3-paper-size-band-rollback.sql}.20261006-B-SIZING-DEC-RESTORE.removed`.
**COMMIT:** the `B-SIZING-DEC-RESTORE inc3 r6` commit that adds this entry.

## 2026-10-06 — the Directive 11.7B adaptive-ROI chain, its drift guard, a cache clearer and `simulateTrade` — B-VTS-TELEMETRY-AGGREGATES (row 4a, `#1141`), CC-C
**WHAT:** `getAdaptiveExpectancy`, `getAdjustedMinROI`, `checkExpectancyDrift` (`server/core/calculations/expectancy.ts`); `checkConfidenceDrift` + `DRIFT_LOG_PATH` (`server/core/logging/vts-telemetry.ts`); `clearPredictiveConfidenceCache` (`server/core/utils/score-calculator.ts`); `VTSService.simulateTrade` (`server/services/vts-service.ts`); the `'expectancy_tuning'` line in `server/startup/b72-warmup.ts`. Also the `|| regimeData['SKIPPED']` fallback inside `getRegimePerformance`.
**WHY:** zero callers at the ref (tests excluded): `getAdjustedMinROI`, `checkExpectancyDrift`, `clearPredictiveConfidenceCache` and `simulateTrade` have none; `getAdaptiveExpectancy` and `checkConfidenceDrift` were called only by those. The `SKIPPED` fallback could never fire: cells are keyed by executed trades' strategy and nothing writes a `SKIPPED` one (0 in the live store and in every trade file on disk; control 168). Directive 11.7B (`5c95f5612`) Tasks 4-5.
**BLAST RADIUS / STATE-WRITE CENSUS:** `checkConfidenceDrift` appended to `logs/telemetry/confidence_drift.log` — never called, so no reader depends on new lines. The others write nothing. Module `expectancy_tuning` (3 rows) loses its only reader; its boot prefetch goes in this commit and the rows retire in `#1156` (sprint row 4a2). `getMarketOutcome` stays (still called by `updateOpenTrades`). `tsc` baseline 338 = 338.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/{expectancy.adaptive-roi-chain,vts-telemetry.checkConfidenceDrift,score-calculator.clearPredictiveConfidenceCache,vts-service.simulateTrade}.20261006-B-VTS-TELEMETRY-AGGREGATES.ts.removed`.
**r2 (Langston Step 4):** also `resetTelemetryCache` (`server/core/logging/vts-telemetry.ts`) — zero callers at the ref and at the parent; it wrote only the in-memory store, and being uncalled no reader depends on that write; its comment promised a reload from disk no code performs. Archive `vts-telemetry.resetTelemetryCache.20261006-B-VTS-TELEMETRY-AGGREGATES.ts.removed`.
**COMMIT:** the `B-VTS-TELEMETRY-AGGREGATES` Step-3 commit that adds this entry.

## 2026-10-06 — the engine heartbeat's dead session check + boot recovery, its bus event, the auto-test harness, `clearStaleBusyFlag`, and the bus's two unused helpers — B-ENGINE-HEARTBEAT-DEAD-PATHS (row 2a0b, `#1158` merged into `#521`), CC-B
**REMOVED:**
| Item | Location (pre-removal) | What it was |
|---|---|---|
| `checkSession`, `recoverSessions`, `recoverSession`, `getStatus` | `server/services/active-engine-heartbeat.ts` | The 30-second per-session check (mode-mismatch auto-stop, a consistency check) and the boot recovery/auto-resume. |
| the boot `recoverSessions(AUTO_RESUME_SIMULATIONS)` call | `server/index.ts` (Phase 23 block) | A second boot-time path beside `resumeActiveEngines`. |
| the per-cycle `clusterBus.publish('task_completed', {taskType:'simulation_heartbeat'})` (+ the `health_alert` publish on error) | `active-engine-heartbeat.ts` | 2,880 `cluster_bus_event` rows a day. |
| `auto_test_harness.ts` + `POST /api/auto-test/run` | `server/services/`, `server/routes.ts` | A Phase-24 self-test of the sim. |
| `clearStaleBusyFlag` | `server/services/active-engine-service.ts` | A mode-agnostic orphan-manager clear without a stop. |
| `clusterBus.getRecentEvents`, `clusterBus.cleanup` | `server/services/cluster-bus.ts` | An unscheduled read and an unscheduled retention delete. |
**WHY:** the heartbeat's check and recovery could never act — they gated on `session.userId` (dropped in Phase 2C, `188738f17`), wrote with the `paper_x` id where storage keys by row UUID, and started the engine with no starting balance (2,221 "missing required fields" warns on 2026-10-06 by 18:29Z). Introduced together with the harness in `4556a834e` (2025-10-19, Replit) as the 30-second enforcer of a session time limit that was never built (removed by `B-ENGINE-STOP-DURATION-COLUMN`). The harness had zero client callers, was already broken (no-balance start; reads a `reconciliation` field that does not exist) and was the ONLY reader of the heartbeat's bus rows (its own check asserted `events.length >= 0`). `clearStaleBusyFlag`, `getRecentEvents` and `cleanup` had zero callers. **NOT the Central Clock** — that is `central-clock.ts`, untouched; the census of its subscribers is in the pre-audit §1b.
**KEPT:** the heartbeat's orphan-manager heal, now `stopAndClearOrphanManager` (STOP, then clear) via the paper operation queue; the start path's orphan branch uses the same helper.
**BLAST RADIUS / STATE-WRITE CENSUS:** the removed writes were `active_engine_sessions` updates (never reached) and `cluster_bus_event` rows (reader deleted in the same commit). `cluster_bus_event` retention moves to `b75-retention-sweep.ts` (30 d, delete-only, seeded by migration). `tsc` baseline synced 338 → 337 (the harness file's one entry dropped).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/{active-engine-heartbeat.pre-B-ENGINE-HEARTBEAT-DEAD-PATHS.ts,auto_test_harness.ts}.removed`.
**COMMIT:** the `B-ENGINE-HEARTBEAT-DEAD-PATHS` Step-3 commit that adds this entry.

## 2026-10-07 — two non-live FX5 scanner copies, a never-started trading scheduler, nine root test scripts, and three orphaned Walter-era services — B-ROOT-DUPLICATE-SCANNER-RETIRE (row 2a0d, `#1161`), CC-B
| removed | where | what it was |
|---|---|---|
| root `fx5-scanner.ts` (1,174 lines) | repo root | An old copy of `server/services/fx5-scanner.ts` (`b4ff71025`, 2026-03-20, Replit; intent `INFERRED-FROM-CODE` — an edit landed on a stray copy). Never compiled (`tsconfig` include = `client/src`, `shared`, `server`), zero importers. |
| `BATCH_19G_HF2/` (3 files: `INSTRUCTIONS.md`, `server/services/fx5-scanner.ts` 1,135 lines, `server/services/market-scanner.ts` 853 lines) | repo root | A Replit patch drop (`238d33154`, 2026-03-19, *"Batch 19G HF2: Fix pattern filter DB field mapping"*). Never compiled, zero importers. |
| `server/core/system/trading_scheduler.ts` (136 lines) | the only file in its folder | `57f8a05bd`, 2025-12-20 (*"Align trading engine subsystems…"*). Zero importers; its constructor line `[A3.R9.0][SCHEDULER] TradingScheduler initialized` (fires on module load) appeared 0 times in the retained staging logs (controls: `RTBRefreshService` 3, `MarketEventScheduler` 2). |
| nine root `test-*.ts` | repo root | Replit Tasks 7-10 hand-run scripts (2025-10-12/21). Three import modules that no longer exist (`risk-manager`, `stage-c-validator`, `nlai-interpreter`); two exercise `behavioral-template.ts`; three are report generators (no assertions) for a hard-coded Replit test user; one checks guardrails against 2025-10 storage APIs. Outside vitest's `include: ['server/**/*.test.ts']`. None executed (a delete needs no execution — Langston C5). |
| `server/services/behavioral-template.ts` (569 lines) | services | `a099a27ee`, 2025-10-12, *"Integrate behavioral templates into Walter's responses"* — the old AI assistant's response shaping. Its one importer, `server/services/system-truth-diagnostic.ts:10`, was deleted in `053080ace` (2026-02-26, Replit) **with no record here** — recorded now, retroactively (§9.4 disposition 1). `B55` (`f52c87e17`, 2026-04-10, the full Walter purge) edited one line in it instead of deleting it. |
| `server/services/schema-audit.ts` (253) + `server/services/provenance-governance.ts` (556) | services | `357354d34`, 2025-10-16, *"Add data provenance and schema governance to track data origins"* — freshness across the BoB/Cortex/Walter layers. `schema-audit`'s only importer is `provenance-governance`, which nothing imports; `B55` scrubbed its Walter lines rather than removing it. Both default their reports to `/home/runner/workspace` (the Replit layout). |
**WHY — and the two hazards are DIFFERENT IN KIND (Langston C-2):** both FX5 copies subscribed to the Central Clock under the live scanner's id `'FX5Scanner'`, so loading either would have **REPLACED** the live scanner's tick handler (`central-clock.ts` takes the update branch on a duplicate id). The scheduler subscribed under its OWN id `'TradingScheduler'` and called `centralClock.start()`, so loading it would have **ADDED** a fan-out. The services are the surviving fragments of the removed Walter/NLAI family (`nlai-interpreter` removed `080078bd8`, 2026-02-23): disposition (5), stated from the commits, not from the importer count alone (Langston C-1).
**CENSUS (with controls):** `centralClock.subscribe(` had 8 code sites before this commit and 5 after — exactly the live subscribers, every id unique (fenced by `b-root-duplicate-scanner-retire.test.ts`, whose census walks every `.ts`/`.tsx` file from the REPO ROOT, skipping `node_modules`, `.git`, `dist` and `tests` directories — both retired copies lived outside `server/`, so a `server/`+`shared/` walk could not have seen a re-introduced one (Langston Step-4 condition 1). Mutation-proved at the root: a planted `BATCH_19H_HF1/server/services/fx5-scanner.ts` subscribing as `'FX5Scanner'` fails both checks). Importers of every deleted file at the ref: zero (scoped to `server/`, `client/`, `shared/`, `scripts/`; control `rtb-refresh-service` 8). `.tsc-baseline.json` held zero entries for all deleted paths ⇒ the tsc baseline is UNCHANGED, no sync.
**LEFT INTENTIONALLY:** `docs/current_state/screeners_export/` (18 files, its `backend/fx5-scanner.ts` 320 lines with no subscribe call) — a curated export of the whole screener for a past review, kept as labelled history. The pasted directives in `attached_assets/` that mention the deleted scripts stay (history).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/*.20261007-B-ROOT-DUPLICATE-SCANNER-RETIRE.removed` (17 files, path separators as `__`).
**COMMIT:** the `B-ROOT-DUPLICATE-SCANNER-RETIRE` Step-3 commit that adds this entry.


## 2026-10-07 — `UnifiedPriceCache.getPrice` and its `rest_fetch` writer tag — B-PRICE-FEED-TRUTH increment I2 P2c (`#1146`, `#1173`)
| removed | where | what it was |
|---|---|---|
| `async getPrice(symbol, bucketType = 'readyToBuy')` | `server/services/price-cache.ts` | The on-demand single-symbol REST read (A4.R10R-1). On a stale or absent row it auto-subscribed the symbol into the bucket (default `'readyToBuy'`) through the LEGACY reason — permanent for the process — then fetched it alone. |
| `'rest_fetch'` in `SidesWriter`; `writeKeyAcc.getPrice`; `'getPrice'` in `RestWriteSite` | `price-cache.ts`, `market-data/rest-write-keys.ts` | Its writer tag, its ledger accumulator and its `[3n.l][WRITE_KEYS] site=getPrice` line. |
**WHY:** zero production callers (tree-wide `.getPrice` census at `6619dcba2`: only `livePricingAdapter.getPrice` at `metrics-core:103` and `verification-test-protocol:322`; positive control `b-rest-sides-to-cache-inc1.test.ts:159/:179`, which called it). It was a third writer of bucket membership that I2's caller-declared REST eligibility could not reach, so keeping it would have left a path that re-admits an xStock to the Kraken spot request (Langston Step-2 r2: *"fold the eligibility rule in, or delete the method — my lean is delete"*).
**STATE-WRITE CENSUS (§9.5(a-ii)):** cache rows — still written by `refreshBucket`/`getBatch`/the WS and adapter writers, and no reader keys on `rest_fetch` (the only reader of the tag, the P-7k source fence, is updated in the same commit); bucket membership — the remaining writers are `subscribe` (crypto callers), `getBatch`'s eligible re-injection and `setReasonMembers`; the ledger accumulator and its log line — read only by `logHealthLine`, removed with it, and by no script (`git grep` over `scripts/` and `server/`). The two tests that called it are re-pointed onto `getBatch`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/price-cache.getPrice.ts.removed`.
**COMMIT:** the `B-PRICE-FEED-TRUTH` I2 Step-3 commit that adds this entry.

## 2026-10-08 — the three `expectancy_tuning` rows in `module_constants` — B-EXPECTANCY-TUNING-ROWS-RETIRE (row 4a2, `#1156`)
| removed | where | what it was |
|---|---|---|
| `expectancy_tuning` × 3 rows (win-rate floor 0.4, medium 0.5, high 0.6; scope `(*, *, *, *)`) | `module_constants` (staging + every environment the migration runs in) | thresholds read only by `getAdjustedMinROI`, deleted by row 4a (`B-VTS-TELEMETRY-AGGREGATES`); the boot warm-up's prefetch of the module was removed in the same row |
**WHY:** no reader remained, so the rows looked tunable and did nothing (`LEVER_INVENTORY.md` B72-CORE-008/009/010).
**CENSUS:** readers of the module at `d4c688b88` — none (the deleted function was the only one; Langston re-derived at Step 2); writers — the seed migration only.
**ROLLBACK / ARCHIVE:** `drizzle/migrations/2026-10-07-b-expectancy-tuning-rows-retire-rollback.sql` (tracked) restores all three with their values and `updated_by`. **Order: run it BEFORE deploying any code older than `d4c688b88`, or that code refuses boot.**
**COMMIT:** migration `2fee017cc` (+ header `ff5a21d39`); deployed `0c8ef5da2`.

## 2026-08-07 — the class-less 11.7S posture mechanism — B-SIZING-DEC-RESTORE obj-10 (Kyle 2026-08-06/07: "delete, don't retire") — ⚠️ ENTRY BACKFILLED 2026-10-09 at the batch's Step 10
| removed | where | what it was |
|---|---|---|
| `resolveStrategyMode`, `REGIME_TO_MODE_MAP`, `STRATEGY_MODE_OVERLAYS`, `getModeOverlay`, `getOverlayForStability`, `applyModeOverlay`, the class-less `meetsConfidenceFloor`, `recordModeExecution`, the aggregate mode counters and their reader (`getModeStats`) | `server/core/governance/strategy-modes.ts` (+ the panel's reader in `routes.ts`) | Directive 11.7S (born `9d00fa9c3`, 2026-01-30): a class-less NORMAL/DEFENSIVE/SURVIVAL overlay on size, stop, target, confidence floor and cooldown, resolved from global regime stability |
**WHY:** it was damping the VTS trades the system learns from (DEFENSIVE ×0.6 on ~900 a day, SURVIVAL ×0.25 on ~741 a day) on a premise that had rotted ("effectively always NORMAL"). Kyle: *"we are learning from trades affected by a mechanism we plan to replace."*
**WHAT SURVIVES, deliberately:** the AMR per-class path (`getModeOverlayForClass`, `getSlotCapForMode`, `meetsConfidenceFloorForClass`, `resolveStrategyModeFromWeather`) and the per-class stat recorders. The AMR is the only posture writer and is in shadow, so no posture is applied. The `strategyMode` trade stamp is kept.
**CENSUS:** the aggregate counter and its reader went together, so no reader survives a deleted writer (§9.5(a-ii)); the 11.7S subject test was archived and the AMR probe re-pointed (37 of 37).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/directive-11.7S-strategy-modes.test.ts.removed`; git history holds the module body. **FENCE:** `server/tests/integration/b-sizing-legacy-deletion-fence.test.ts` (obj-10 block; landed unproven at `22e133a5c` and is no longer labelled so at head).
**COMMIT:** `22e133a5c` (2026-08-07); live since `213e162dc`.
**WHY BACKFILLED:** rule 18 required this entry in the same batch; the module header cited this log and the entry did not exist. Found at Step 10 (§9.4 disposition 1).

## 2026-10-06 — five plain-mean ATR bodies, five geometry fallbacks, and the `atr_fallback_daily_range_frac` constant — B-ATR-BAD-PRINT (row 2a, `#1153`), CC-B — ⚠️ entry written at Step 10 (2026-10-10), after the migration ran on staging, as the change list stated
| removed | where (pre-removal) | what it was |
|---|---|---|
| the plain-mean ATR bodies (each function kept as a one-line adapter onto the shared E3) | MCE `computeATR` (`market-context-engine.ts`), `strategy-engine.ts` `computeATR`, `strategy-helpers.ts` `calculateATR`, `fx5-scanner.ts` `computeATRFromOHLC`, `market-scanner.ts` `computeATR14`, `xstock_spot/scanner.ts` `computeATRFromOHLC` | six copies of a 14-bar (xStock DBS 56-bar) true-range mean with differing degenerate arms; one bad print carried the whole value |
| `?? currentPrice * 0.02` ATR, and `stopPrice ?? currentPrice * 0.97` / `targetPrice ?? currentPrice * 1.03` | `signal-orchestrator.ts` pattern loop (`:2279`, `:2304-2305` at `3576d3981`) | a fabricated 2 %-of-price ATR and ±3 % levels; introduced `1b917598a` 2026-03-17 (Replit, copied from an instructions file) |
| `currentPrice * 0.01` / `* 0.02` stop and target | `pattern-recognizer.ts` `patternToTradeSignal` (`:585-586`) | a fabricated 1 % / 2 % geometry when no ATR was passed |
| `(high24h − low24h) × atr_fallback_daily_range_frac` | `strategy-engine.ts` (`:236`, `:1243`) | a daily-range stand-in wearing the `atr` name (ruling (e): fail closed) |
| `module_constants` row `strategy.vwap_pullback` / `atr_fallback_daily_range_frac` (0.10) | staging DB | the constant's only reader went with the line above |
**WHY:** rule 15 and ruling (e) — a fabricated ATR sets real stops and targets; a missing ATR now means no signal (counted as `PATTERN_ATR_DROPS`), never an invented one.
**BLAST RADIUS / STATE-WRITE CENSUS:** the removed fallbacks wrote nothing themselves; their values flowed into signal geometry. Fallback volume measured before removal (Step-1 condition 3): live blast radius zero for the daily-range stand-in; the five diagnostic surfaces now return null. Reader census for the constant: one reader, removed in the same commit (change list §7).
**VERIFIED AFTER DEPLOY (`0c8ef5da2`, read 2026-10-10):** the row is gone (0 rows; control: 17 other `strategy.vwap_pullback` rows present); `PATTERN_ATR_DROPS 0` on every pool line of the running process.
**ARCHIVE:** no file was deleted (each function body was replaced in place and each fallback was an inline expression) — git history holds them at `ef4c7c8be^`; the row is restored by `drizzle/migrations/2026-10-06-b-atr-bad-print-retire-daily-range-frac-rollback.sql` (tracked).
**COMMIT:** `ef4c7c8be` (Step 3); migration `2026-10-06-b-atr-bad-print-retire-daily-range-frac.sql`; deployed `0c8ef5da2`.

## 2026-10-07 — the cluster bus's persistence: the `cluster_bus_event` table, the `bus_event_topic` enum, the persist branch and its retention entry — B-CLUSTER-BUS-PERSIST-DISPOSITION (row 2a0c, `#1159`), CC-B — ⚠️ entry written at Step 10 (2026-10-11), after the 10-11 sweep, as the change list stated
| removed | where (pre-removal) | what it was |
|---|---|---|
| the persist branch, `persistTopics`, the `db` / `clusterBusEvent` / two type imports | `server/services/cluster-bus.ts` | `publish()` wrote every persisted topic to `cluster_bus_event` |
| `busEventTopicEnum`, `clusterBusEvent`, `insertClusterBusEventSchema`, `InsertClusterBusEvent`, `ClusterBusEvent` | `shared/schema.ts` | the table's schema; `BusEventTopic` kept as a plain union of the same eight labels |
| the `cluster_bus_event` entry | `server/scripts/b75-retention-sweep.ts` (`PLAIN_RETENTION_TABLES`) | 30-day age-delete, added by 2a0b on 2026-10-06 |
| table `cluster_bus_event` (~269k rows), type `bus_event_topic`, seed `data_lifecycle.cluster_bus_event.hot_retention_days` | staging DB | dropped by `2026-10-07-b-cluster-bus-persist-remove.sql`, no `CASCADE` |
**WHY:** after `B-ENGINE-HEARTBEAT-DEAD-PATHS` (row 2a0b) removed its main writer, the table had zero programmatic readers; it was write-only audit telemetry (rule 18, Langston's §13 home for `#1159`).
**BLAST RADIUS / STATE-WRITE CENSUS:** the one removed writer's only state was the table it dropped with; `publish()` still delivers to in-process subscribers (test: a formerly persisted topic reaches a subscriber with a `db` mock that throws on any access). Migration safety measured by Langston on staging: `cluster_bus_event.topic` was the only column on the enum, zero FKs, zero dependent views.
**VERIFIED AFTER DEPLOY (`ad01f5339`, 2026-10-10 11:59Z):** `to_regclass` NULL, 0 `bus_event_topic` types (control: 96 live enums), the seed gone (control: 17 other `hot_retention_days` keys); the 2026-10-11 02:15Z sweep printed no `cluster_bus_event` line and `plain_deleted` = `xstock_qd_probe_history`'s 137,376 exactly, failed=0.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/cluster-bus.pre-B-CLUSTER-BUS-PERSIST-DISPOSITION.ts.removed` (the bus before the change); the schema entries are in git at `b523c86bf^:shared/schema.ts`; the table and enum are restored by `drizzle/migrations/2026-10-07-b-cluster-bus-persist-remove-rollback.sql` (tracked) — **run it FIRST, then revert the code.**
**COMMIT:** `b523c86bf` (Step 3), conditions `9ab39a45a`; deployed `ad01f5339`.

## 2026-10-11 — `LivePricingAdapter.WS_CACHE_FALLBACK_MS` — B-PRICE-STALENESS-BOUND P5 (sprint row 33, `#743`), CC-C
**WHAT:** the private constant `WS_CACHE_FALLBACK_MS = 25000` (`server/services/live-pricing-adapter.ts`, was `:411` at `c5e63ef8b`, commented "≥25s = REST fallback (was 5s)").
**WHY:** declared and never read — a number that looks like a governing threshold and governs nothing (rule 18). The adapter's REST fallback is decided by `WS_CACHE_FRESH_MS` and the caller's `staleThresholdMs`.
**BLAST RADIUS:** whole-tree census at `c5e63ef8b` — one occurrence, the declaration, no reader (re-derived by Langston at Step 2 with a positive control: `WS_CACHE_FRESH_MS` returns live read sites). A private class field writes no state.
**ARCHIVE:** git only — `c5e63ef8b:server/services/live-pricing-adapter.ts` (one line; no `.removed` copy for a single constant).
**COMMIT:** this batch's Step-3 part 3.

## 2026-10-12 — `hasPair`, `purgeInactiveClassSignals`, `promoteSignal`'s `'promoted'` fallback and its second call, fx5-scanner's unused import — B-RTB-REFRESH-LIVE-PRICE (sprint row 59e, `#1189`), CC-B
| removed | where (pre-removal) | what it was |
|---|---|---|
| `hasPair(symbol, mode)` | `server/core/rtb/ready_to_buy_service.ts` | a queued-pair existence check filtering `status: 'queued'` (a status no code writes); **zero callers** |
| `purgeInactiveClassSignals(mode, ctx)` | same file | the #320 defense-in-depth re-eval purge; its only caller went with Mechanism A (`d2306518e`, 2026-07-22) — **zero callers since**. The surviving #320 guard is the admission chokepoint in `queueSQESignal` |
| the `status: 'promoted'` write on a failed delete, inside `promoteSignal` | same file | marked a row `promoted` when its delete threw, then the engine opened anyway; a `promoted` row is invisible to `getQueuedSignals` ⇒ permanent. Now: `'delete_failed'`, nothing written, not opened |
| the second `promoteSignal(signal.id, tradeResult.tradeId)` call | `server/services/active-execution-engine.ts` | always found nothing (the first call had deleted the row) and only logged a warning |
| `import { readyToBuyService }` | `server/services/fx5-scanner.ts` | never used (TypeScript elided it, so no runtime change) |
**BLAST RADIUS / STATE-WRITE CENSUS:** `purgeInactiveClassSignals` wrote queue deletes and latch-map deletes and `hasPair` read only; with zero callers neither wrote anything in production. The `promoted` fallback's state (a `promoted` row) had no reader on the live path (0 such rows at 2026-10-12). Census at Step 2 (`Scope Files/B_RTB_REFRESH_LIVE_PRICE_PRE_AUDIT.md` §1.9); `tsc` 337 = 337; full suite unchanged.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/ready_to_buy_service.hasPair-purgeInactiveClassSignals.pre-B-RTB-REFRESH-LIVE-PRICE.ts.removed` (both methods verbatim); the rest is in git at `40306a0a0^`.
**COMMIT:** `40306a0a0` (Step 3), `e8f575d3c` (Step-4 r2); deployed `e8f575d3c` 2026-10-12T08:58:11Z. Record: `Batch Completion/B_RTB_REFRESH_LIVE_PRICE_COMPLETION_REPORT.md`.

## 2026-10-20 — the 8.8.5 channel-watchdog cluster, the `sentinelResets` counter, the adapter's `softResubscribe` and the integrity monitor's `triggerSoftResubscribe` — B-BOOK-CHECKSUM-CIRCUIT-BREAKER (pre-sprint item 1, `#1220`), CC-B
| removed | where (pre-removal) | what it was |
|---|---|---|
| `startChannelWatchdog`, `stopChannelWatchdog`, `resetChannelWatchdog`, `handleChannelTimeout`, `refreshChannel` + the `channelWatchdogTimers` field + the `channelWatchdogs` health metric + the `volumeClassifier` / `VolumeTier` / `TIER_THRESHOLDS` import | `server/exchanges/kraken/kraken-websocket-adapter.ts` | the Phase 8.8.5 per-symbol tier-aware watchdog: a timer per symbol that re-subscribed BOTH channels on silence. **Nothing ever armed it:** `startChannelWatchdog`'s only callers were `resetChannelWatchdog` (which re-arms only an existing timer) and `refreshChannel` (whose only caller was `handleChannelTimeout`, fired by a timer `startChannelWatchdog` sets). Outside the cluster: zero production callers, one test stub. The volume classifier itself is untouched (still used by `index.ts`, `routes.ts` and a diagnostic script) |
| `sentinelResets` — six sites: the field, the increment inside `handleChannelTimeout`, the health-log template line, the `getHealthMetrics` return type and value, `resetHealthMetrics` | same file | a counter incremented only by the unreachable watchdog, so it was always 0. **The same-named counter in `server/services/verification-test-protocol.ts` is independent and NOT touched** |
| `softResubscribe(symbol)` | same file | the 8.9.5 recovery: deleted the symbol's book and raw mirror, unsubscribed ticker AND book, waited 500 ms, re-subscribed both. **Called on every checksum mismatch, it WAS the 2026-10-13 wipe loop** (the next delta built a partial book on the empty map, mismatched, and was wiped again at frame rate until Kraken rate-limited the connection). Replaced by the circuit breaker's book-only resync, which holds the book and sends one request per episode stage |
| `triggerSoftResubscribe(symbol, driftPct)` | `server/services/monitoring/mini-book-integrity-monitor.ts` | an uncalled wrapper kept on purpose in B-MBIM-SWITCH-ON for the WS-lifecycle batch that `#507` homed — **this is that batch.** It called the deleted `softResubscribe`; the monitor stays log-only, and book integrity is the checksum breaker's |
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)):** the watchdog cluster wrote only its own timer map (reader: the removed `channelWatchdogs` metric) and `sentinelResets` (readers: the health-log line and `getHealthMetrics`, both removed with it; `GET /api/diagnostics/8.8.5/health` returns the metrics object, and the client has zero reads of `sentinelResets` or `channelWatchdogs`, `git grep` at `e400fed12` over `client`, `shared` and `scripts`). `softResubscribe` only DELETED state, so no surviving reader depended on a write of its; its callers were the checksum arm (replaced), the monitor wrapper (deleted) and tests (re-pointed: `b-price-side-p7b-book-unsubscribe` tests 3, 4 and 8 now drive the breaker's resync; `b507` stubbed it and now asserts the breaker state). `tsc` baseline 329 = 329; every test file that imports the adapter, the touch-price modules or the monitor passes.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/kraken-websocket-adapter.channel-watchdog-cluster.20261020-B-BOOK-CHECKSUM-CIRCUIT-BREAKER.ts.removed` · `kraken-websocket-adapter.softResubscribe.20261020-B-BOOK-CHECKSUM-CIRCUIT-BREAKER.ts.removed` · `mini-book-integrity-monitor.triggerSoftResubscribe.20261020-B-BOOK-CHECKSUM-CIRCUIT-BREAKER.ts.removed` (all verbatim from `e400fed12`).
**COMMIT:** the batch's Step-3 commit (sha recorded here at Step 10). Record: `Scope Files/B_BOOK_CHECKSUM_CIRCUIT_BREAKER_PRE_AUDIT.md` plan item 8.

---

## 2026-10-21 — 19 superseded Langston persona, procedure and skill files — B-LANGSTON-CLAUDEMD-RESIDUAL (P3, scope OBJ-2), CC-INFRA

**WHAT:** every tracked file in `Claude Comms and Packages/Langston/` except `langston-call.sh` — 19 files, 164,264 B.
| path under `Claude Comms and Packages/Langston/` | bytes | archive copy |
|---|---|---|
| `AGENTS.md` | 4724 | `_archive/deleted-code/langston-persona.AGENTS.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `BOOTSTRAP.md` | 22512 | `_archive/deleted-code/langston-persona.BOOTSTRAP.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `CCPI_LANGSTON_SECTION.md` | 7385 | `_archive/deleted-code/langston-persona.CCPI_LANGSTON_SECTION.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `HONESTY_RULE_ADDENDUM_DRAFT.md` | 6198 | `_archive/deleted-code/langston-persona.HONESTY_RULE_ADDENDUM_DRAFT.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `IDENTITY.md` | 5095 | `_archive/deleted-code/langston-persona.IDENTITY.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `LANGSTON_TELEGRAM_FORUM_SETUP.docx` | 13176 | `_archive/deleted-code/langston-persona.LANGSTON_TELEGRAM_FORUM_SETUP.docx.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `MEMORY.md` | 10425 | `_archive/deleted-code/langston-persona.MEMORY.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `OPUS_4_6_SWAP_PROCEDURE.md` | 4169 | `_archive/deleted-code/langston-persona.OPUS_4_6_SWAP_PROCEDURE.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `SOUL.md` | 18571 | `_archive/deleted-code/langston-persona.SOUL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `USER.md` | 3377 | `_archive/deleted-code/langston-persona.USER.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-claude-code-ops/SKILL.md` | 9305 | `_archive/deleted-code/langston-persona.skills.dt-claude-code-ops.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-governance/SKILL.md` | 3799 | `_archive/deleted-code/langston-persona.skills.dt-governance.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-kyle-reports/SKILL.md` | 5593 | `_archive/deleted-code/langston-persona.skills.dt-kyle-reports.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-master-workflow/SKILL.md` | 8485 | `_archive/deleted-code/langston-persona.skills.dt-master-workflow.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-planning/SKILL.md` | 6717 | `_archive/deleted-code/langston-persona.skills.dt-planning.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-replit-ops/SKILL.md` | 6283 | `_archive/deleted-code/langston-persona.skills.dt-replit-ops.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `skills/dt-verification/SKILL.md` | 6115 | `_archive/deleted-code/langston-persona.skills.dt-verification.SKILL.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `staged-updates-2026-04-14/BOOTSTRAP_ADDITIONS.md` | 14033 | `_archive/deleted-code/langston-persona.staged-updates-2026-04-14.BOOTSTRAP_ADDITIONS.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |
| `staged-updates-2026-04-14/MEMORY_NEW.md` | 8302 | `_archive/deleted-code/langston-persona.staged-updates-2026-04-14.MEMORY_NEW.md.20261021-B-LANGSTON-CLAUDEMD-RESIDUAL.removed` |

**WHY:** rule 18 / Langston's §15, disposition (5). They are the April-era persona set from before his 2026-05-06 move to Claude Code — they call him "Autonomous Build Orchestrator", name Telegram and a Windows `G:` path — and this batch commits his LIVE rules file as `comms-infra/langston/LANGSTON_CLAUDE.md`, so the repo must hold ONE copy anyone is told is authoritative (Langston r1 CHANGES-2: *"staging a copy of the RULEBOOK, or of your PERSONA, is the bug"*).
**CENSUS BEFORE THE CUT:** no live tool reads any of them (box-wide grep of `/usr/local/bin /usr/local/sbin /opt/discord-bridges /etc/systemd/system /etc/cron.d`: no hit for the folder; his CLAUDE.md's one hit is a DIFFERENT folder, `Langston Design Asks/`); none of the 7 skills is installed under his `.claude` (Langston measured, 0 of 7 against 37 `SKILL.md` present). In the repo they are named only by frozen history (completion reports, scope files, the archived CCPI) — records, not readers.
**LEFT, NAMED, so a later grep is not read as a missed sweep:** `Claude Comms and Packages/Langston/langston-call.sh` (and its sibling fork `Claude Comms and Packages/comms-infra/langston-call.sh`) — stale copies of the LIVE `/usr/local/bin/langston-call`, kept with a one-line warning; making the live script repo-canonical is `#1004` (P19-B12, `#652`). `.gitignore:72` (ignores `LANGSTON_SETUP_REFERENCE.md`, the credentials reference the archived CCPI names) — KEPT, Langston r2 C-1.
**ARCHIVE:** each file moved by `git mv` to the path in the table (history follows the rename; git is authoritative). **COMMIT:** `9384b919a`, 2026-10-20T22:54:09Z. ⚠️ The archive filenames and the warning lines say `20261021`/`2026-10-21` — the laptop's local date — while the commit is 2026-10-20 UTC (Langston r1 record item). The filenames are left as they are; this line is the correction.

## 2026-11-04 — six per-tick debug log lines and the three scripts that read two of them — B-DISK-FILE-TIERING OBJ-10 (`#1240`, Kyle KD-2), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| `console.log("[I7-WS-RAW]", rawStr.slice(0, 200))` | `server/exchanges/kraken/kraken-websocket-adapter.ts:811` | every raw socket frame, first 200 chars (`768039bc7`, 2025-12-09, Replit) |
| `[I7-WS-D][BROADCAST_THROTTLED]`, `[I7-WS-D][CACHE_WRITE]`, `[8.8.3-I5][CACHE_UPDATE]`, `[I7-WS-A][CACHE_UPDATE]` | `server/services/live-pricing-adapter.ts:1093`, `:1253`, `:1264`, `:1267` | per-tick cache diagnostics (`ce75ed7c0`, `10883c44b`, `aae6eb614`, 2025-12-08, Replit) |
| `[34.A][BROADCAST]` payload line and its `payloadStr` | `server/services/context-bridge.ts:171-172` | the broadcast payload, 300 chars (`7726b16ff`, 2025-10-31, Replit); the count line at `:168` stays, 1:1 with it |
| `scripts/analysis/b_price_age_truth_reserve_age_split.py` + `.sh` | `scripts/analysis/` | B-PRICE-AGE-TRUTH (`#951`) one-shot read of `[I7-WS-D][CACHE_WRITE]`, 2026-09-11 (`b8beed879`) |
| `scripts/analysis/b_price_side_obj7_step7_reads.sh` | `scripts/analysis/` | B-PRICE-SIDE-BY-JOB OBJ-7 Step-7 reads incl. `[I7-WS-A]`, 2026-09-12 (`96fe877c0`) |
**WHY:** the six lines were 62.19% of a full rotated app log (1,074,487,652 characters, 18:02-20:56Z 2026-11-04; re-derived by Langston); the disk was at 84%. Disposition (4), connected and removed (Langston C1).
**BLAST RADIUS:** each tag pair had exactly one emitter (Langston's census at the ref); after the edit `git grep` finds none of the six, and finds the surviving `[I7-WS-D][BROADCAST_SEND]` (control). `rawStr` stays (it is parsed); `payloadStr` had no other use. Readers: the three scripts above, whose consumers (rows `8g`/`8g-bis`) moved to `B-PRICE-STALENESS-BOUND`, closed 2026-10-20 (`GOVERNANCE_EXCEPTIONS:63`); left in place they would print a zero reading as "no cache writes" (Langston C3). Records that cite them (completion reports, change lists, scopes) stay as history.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/<name>.20261104-B-DISK-FILE-TIERING.removed` for each of the three scripts (verbatim); the six log lines are in this entry.
**COMMIT:** `cdc3e4c60`. ⚠️ The removal comments at each site name the dead tags, so a source `git grep` for a tag still returns a `server/` hit; the cut is verified on a rotated LOG (awk tally by tag pair), not by a source grep (Langston, Step 4).

---

## 2026-11-04 — the Phase 41F-L broadcast trace writer — B-DISK-FILE-TIERING (`#1233`, pre-audit P5), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| the `if (update.type.startsWith('trade_') || …) { appendFileSync('diagnostic-reports/phase-41F-L-trace.ndjson', …) }` block, and its only import `appendFileSync` from `fs` | `server/services/context-bridge.ts` (the block at `:175-189` and the import at `:6` at `fefd41e51`) | a validation tracer from the Phase 41F-L paper-trading test directives (`3478ddcbd`, 2025-11-02; the directives are in `attached_assets/`): every `trade_*` and `health_engine` broadcast appended to an NDJSON file, failures swallowed. That phase closed long ago; the file reached **5.37 GB** on staging, growing about 24 MB a day |
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)):** the block wrote ONE thing, that file. Readers of the file: **none** in `server/`, `client/`, `scripts/`, `tests/` (`git grep` for `phase-41F-L-trace` at the ref; the only test hit, `tests/phase-41F-L-simulation.spec.ts:125`, is a screenshot path, `phase-41F-L-final.png`). `appendFileSync` had no other use in the file. The broadcast itself is unchanged.
**THE FILE:** archived to warm storage by `server/scripts/b-disk-file-tiering.ts --trace` AFTER this deploy, once it has stopped growing (the script refuses a file written in the last hour) — writer first, then the archive, so the proof's line count is exact (Langston Step 2 C1).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/context-bridge.phase-41F-L-trace-writer.20261104-B-DISK-FILE-TIERING.ts.removed` (verbatim).
**COMMIT:** the batch's Step-3 commit (sha recorded here at Step 10). Record: `Scope Files/B_DISK_FILE_TIERING_PRE_AUDIT.md` P5.

---

## 2026-11-05 — the legacy JSONL trade index and its matcher in the nightly replay script — B-XSTOCK-CORRELATION-COLLECT (row 105), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| module-level `buildVtsTradeIndex(daysBack)`, `findVtsTradeByNaturalKey(...)`, their `VtsTradeIndexEntry` type and `VTS_LOGS_DIR`, plus the now-unused `fs` / `path` imports | `server/scripts/replay-ablation.ts` (`:70-173` before removal) | B67.0.1's natural-key index of closed VTS trades, keyed `symbol|strategy` |
**WHY:** unused since B-NEW-33 moved matching into `server/services/factor-replay-core.ts`; the replay's own block imports that module's `buildVtsTradeIndex`, which shadowed this one, and `findVtsTradeByNaturalKey` had no caller. It also carried the class-less key this batch removes from the live matcher (P-6), so leaving it invited re-wiring the defect.
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)):** both functions were pure reads (log files in, a Map out); they wrote no state, so no reader can be orphaned. Callers: none — `grep -n` in the file shows only the definitions and the shadowing import; neither name was exported. `tsc` on the file: same single pre-existing error before and after.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/replay-ablation.legacy-vts-index.20261105-B-XSTOCK-CORRELATION-COLLECT.removed` (verbatim).
**COMMIT:** `c74ff4dbf` (Step 3), reverted at `ca10b8534` and re-landed exactly at `bd76492b4` (Step 4); live since deploy `0f4835b5a`. Record: `Scope Files/B_XSTOCK_CORRELATION_COLLECT_PRE_AUDIT.md`, change list.

## 2026-11-05 — the crypto-only pair-correlation config accessor — B-XSTOCK-CORRELATION-COLLECT (row 105, P-3), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| `getCurrentPairCorrelationConfig()`, the private `pairCorrelationConfig` field, its reset and its assignment in `refreshPairCorrelationConfig` | `server/services/market-context-engine.ts` (`:280`, `:335`, `:849-854`, `:1203-1206` before removal) | B68.3's single global config, kept as "the crypto_spot config for back-compat" after B79.0n made the config per class |
**WHY:** its only callers were the two `?? getCurrentPairCorrelationConfig()` fallbacks this batch removed (P-3: a class missing from the per-class map must skip the factor, not borrow crypto's apply-on config). With no caller it is legacy (rule 18).
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)):** the field was written at `:335` (reset) and `:854` (refresh) and read only by the accessor; the accessor had no caller in `server/`, `client/`, `scripts/` or tests after P-3 (`grep`). `tsc` on the file: no errors before or after. The crypto-presence assertion in the refresh is kept.
**COMMIT:** `c74ff4dbf` (Step 3), reverted at `ca10b8534` and re-landed exactly at `bd76492b4` (Step 4); live since deploy `0f4835b5a`.

## 2026-11-05 — the old crew-status page: its six scripts and its Discord poster — B-STATUS-BOARD OBJ-6 (pre-audit P10, `#1227`), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| `crew-status.py` (66,549 B) | `comms-infra/laptop/` | the laptop job that derived "who is doing what" from transcripts, the board and alerts, wrote `~/.claude/crew-status.html` and edited one standing Discord message (B-CREW-STATUS, 2026-08-07) |
| `crew_memory.py` (24,428 B), `crew_context.py` (10,822 B) | `comms-infra/laptop/` | its two helper modules (B-CREW-STATUS-2): imported only by `crew-status.py:18-19` |
| `crew-status-audit.py` (15,798 B) | `comms-infra/laptop/` | a one-off audit of `crew-status.py`'s turn classifier; reads only that file (`:49`) |
| `register-crew-status-task.ps1` (5,326 B) | `comms-infra/laptop/` | installed the Windows scheduled task `DawnTrader Crew Status` (disabled since 2026-08-26) |
| `crew-status-post.py` (4,878 B) | `comms-infra/discord/`; installed at Helsinki `/opt/discord-bridges/` | kept the one standing message in `#general`, state `/var/lib/crew-status/message.json` |
| one `MANIFEST` line + the group comment | `comms-infra/discord/deploy.sh:5`, `:71` | the installer's entry for the poster |

**WHY:** replaced by the status board (`/status-board`, B-STATUS-BOARD), which derives each item's state from the plan on every governance-checker run; the old page had not updated since its task was disabled on 2026-08-26. Kyle-agreed scope, OBJ-6; rule 18.
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)), at `0f4835b5a`:** `git grep` for `crew-status`, `crew_memory`, `crew_context` outside `.md` and the archive finds only (a) the six files themselves; (b) `deploy.sh:5,71` and `comms-infra/helsinki/tests/deploy_tests.sh:150` (edited in this commit: D5 now DERIVES the bridges count from the manifest at the sha under test (14 at this commit) and its old poster-installed clause is dropped; a new D5r plants the poster as an old installer would and asserts the bridges run moves it to the retired folder (Langston C-3), and `deploy.sh` lists it in the bridges `RETIRE` set (C-2) — ⚠️ the assertion read 11 before this commit while the bridges group already listed 15, so D5 was stale since B-LANGSTON-RELIEF added four files on 2026-10-16/17); (c) the ssh-keyholder caller census (`capture_caller_processes.ps1:12`, `caller_capture_bindings.json:10`, `verify_caller_census.py:32,54-57`) — Infra Claude's parked `B-CREW-ACCESS-HARDEN`; NOT edited here — `REQUIRED_CLIENTS` is keyed by `SELECTORS` index (`:68-75`), so removing entry 4 shifts every later key; asked of its owner on Discord 2026-11-05, outcome recorded in the change list; (d) `token-watch/tier.py:5`, a comment naming `#670` (no code reference); (e) three PM sweep data files and `scripts/inventory/*.json` naming the old item in text. **State it wrote, and its disposition:** laptop `~/.claude/crew-status-archive/` (18 MB, last month `2026-08`) KEPT as history (`STORAGE_POLICY.md` §7.5); laptop `crew-status.html`, `-changed`, `-context`, `-pinged`, `-summaries` `.json`, `-task.log`, `crew-status-work/` and the scheduled task; Helsinki `/opt/discord-bridges/crew-status-post.py`, `/var/lib/crew-status/message.json` and the standing Discord message; ⚠️ **found at this census and not in pre-audit A8:** Helsinki `/var/lib/crew-status-explainer/` (130 MB, a model home written by `crew-status.py:680`). The off-repo removals are recorded in the change list when done, with who did them.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/<name>.20261105-B-STATUS-BOARD.removed` for each of the six files, byte-identical to the blob at `0f4835b5a`.
**COMMIT:** this batch's OBJ-6 commit (sha recorded at Step 10).

## 2026-11-05 — four removals in B-ENTRY-GATE increment A (`#1224`, pre-audit A-6, A-9, P5), CC-B
| removed | where (pre-removal, at `59b47cdba`) | what it was |
|---|---|---|
| `ENTRY_PREMIUM_BPS: 10` | `server/strategies/strategy-helpers.ts:24`, in `GLOBAL_CONSTANTS` | an "entry premium" of 10 bps above price for a limit entry, specified by Directive 12.3.2 (`aa2698233`, 2026-03-03, "Documentation only, no code changes") and never built |
| the `BLOCK_SNAPSHOT_MISSING` outcome of `resolveEvBlockDisposition` (and the `chosenNetEv == null` branch; the parameter narrowed from `number \| null` to `number`) | `server/services/ev-block-disposition.ts` | the "snapshot NULL" data-integrity route of the [11.8B] open gate |
| the `EV_SNAPSHOT_MISSING` label and its reject text in the open gate's block branch | `server/services/active-execution-engine.ts` (the `_snapshotMissing` ternaries, `:5834-5841`) | the label that route produced |
| the three `entry × 1.02` target fallbacks | `server/core/rtb/ready_to_buy_service.ts:1778` (rank key), `:1933` (shadow pool); `server/services/active-execution-engine.ts:5459` (`executePromotedSignal`) | a 2 % target fabricated for a plan with none |

**WHY:** `ENTRY_PREMIUM_BPS` had no reader (A-9); a dead "entry premium" beside a new entry window invites re-use. `BLOCK_SNAPSHOT_MISSING` / `EV_SNAPSHOT_MISSING` were unreachable: the open gate returns `POLICY_SNAPSHOT_MISSING` on any non-finite snapshot before it routes (A-6). The fallbacks: Kyle decision 7, *"we shouldn't be doing anything with fallbacks"*; a target-less plan now ranks last, is skipped by the shadow pool and is refused at the promoted open. Rule 18.
**BLAST RADIUS / STATE-WRITE CENSUS (§9.5(a-ii)):** `ENTRY_PREMIUM_BPS` — one occurrence under `server client shared scripts`, its declaration; no indirect read of `GLOBAL_CONSTANTS` (`[…]`, `Object.entries`, spread: none); control `MIN_STOP_DISTANCE_BPS` has readers in four files (Langston re-derived). The disposition — one caller (`:5804`), one `EV_SNAPSHOT_MISSING` writer (`:5843`), no surviving reader of either string in `server shared client scripts` (Langston re-derived); `server/tests/unit/ev-reject-shadow.test.ts:29-30` rewritten, not deleted. The fallbacks — no other `* 1.02` target in `server/` (the two in `server/routes.ts:5369`, `:5491` are 2 % STOP mocks, LEFT INTENTIONALLY). `tsc` baseline unchanged (329 = 329).
**ARCHIVE:** none of the four is a file; git history at `59b47cdba` is the archive.
**COMMIT:** the B-ENTRY-GATE Step-3 (inc A) commits `P1/P1b`, `P4b`, `P5`.

## 2026-11-05 — the phone status board, APP HALF: the page, its route and the file reader — B-STATUS-BOARD OBJ-10 (Kyle KD-35, `#1227`), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| `StatusBoardPage.tsx`, `unavailable.ts`, `unavailable.test.ts` | `client/src/pages/status-board/` | the `/status-board` page and its unavailable-state helper (B-STATUS-BOARD P8, 2026-10-21) |
| the lazy import + `<Route path="/status-board">` | `client/src/App.tsx` | the page's registration |
| `GET /api/status-board` | `server/routes.ts` (the block after the canonical-map routes) | served the checker's board file behind the login |
| `status-board-file.ts` | `server/services/` | read `/var/lib/governance-checker/status-board.json` per request |
| `b-status-board.test.ts` | `server/tests/unit/` | the reader's and route's tests (its subjects go) |

**WHY:** Kyle KD-35 (2026-11-05, `1-system-manual/pm/DECISIONS.md:58`): the phone status board is not to be maintained; retire it cleanly (rule 18).
**BLAST RADIUS (§9.5(a-ii)):** the app half READS only (`status-board.json`); it writes nothing. After the edit, `grep -rn "status-board|StatusBoard|readStatusBoard"` over `server/` and `client/` (`.ts`/`.tsx`) returns nothing; `tsc` baseline 329 = 329; `b-mutating-routes-auth.test.ts` 16/16. The writer (checker half) is removed separately in two commits (pre-audit r8 C-1), and the JSON is moved to the retired folder only after that.
**LEFT INTENTIONALLY (other senses of "status board", so a later grep is not read as a missed sweep):** `PHASE_19_PLAN.md` §1 (a section titled STATUS BOARD); `scripts/inventory/draft.py`, `decisions.json`, `manual_extra.json`; `1-system-manual/pm/reviews/2026-11-04_sweep_data/*.txt` (two files) — plan-row metadata naming the old item.
**LEFT INTENTIONALLY — `NotFound` (added 2026-11-13, Langston Step-8 §13, disposition 1):** `client/src/App.tsx:13` imports `NotFound` from `@/pages/not-found` and uses it nowhere. It became unreachable when the catch-all `<Route path="/:rest*"><Redirect to="/" />` landed (`67aec23f3b`, 2026-02-26), long before this batch, and this batch neither added nor relied on it — so it is not this batch's to delete; listed so a later grep is not read as a missed sweep. A removed route therefore resolves to `/` like any unknown path, which is what Step 7 measured.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/<name>.20261105-B-STATUS-BOARD-RETIRE.removed` for each of the five files (verbatim from the blob).
**COMMIT:** this entry's commit. **DEPLOY:** with the joint deploy of the head after 2026-11-07T13:03:42Z (nothing above `0f4835b5a` deploys before it).

## 2026-11-05 — the guessing trade-record lookup and the close-anyway path — B-CLOSE-WRITER-COSTS P-1/P-3 (KD-17, KD-24), CC-A
| removed | where (pre-removal, at `665daf3f1`) | what it was |
|---|---|---|
| `getClosedTradesBySymbol(mode, symbol)` + its `IStorage` entry | `server/storage.ts:3610` | every non-`never_filled` row for a symbol across ALL modes and classes (its comment said "mode-based"; the query never filtered `mode`); the close then took `find(openedAt && !closedAt)` — the newest of several, possibly another mode's or class's |
| the `if (!trade)` close-anyway block (`CLOSE_NO_TRADE_ROW` log + `close-no-trade-row-<mode>-<symbol>` warning alert) | `server/services/active-execution-engine.ts:5164-5185` | deleted the position with NO trade record carrying its P&L, and said so |
| the `LADDER_NO_TRADE_ROW` log arm in the `finally` | `active-execution-engine.ts:5044-5049` | logged the ladder census dropped when no trade row was found |
| the `if (trade)` guard on the persist block | `active-execution-engine.ts` (the persist block) | became a bare block: the record is now always resolved before it |

**WHY:** KD-17 (never drop a trade) and KD-24 (modes are independent). The close now finds its ONE record by symbol + mode + asset class (`findOpenTradeRecord`) BEFORE it commits, and refuses — keeping the position and raising a critical alert (`close-record-unresolved-<mode>-<symbol>`) — when there is none or more than one. Every case the removed code handled is now that refusal. Pre-audit P-1/P-2/P-3 (Langston PROCEED r7).
**BLAST RADIUS (§9.5(a-ii)):** `getClosedTradesBySymbol` had ONE caller (the close, replaced). The removed block WROTE one alert key; `close-no-trade-row` has 0 code readers (`git grep` at the commit: scope/measurement documents only) and **0 alert rows** on that key across the paper queue 2026-09-19 → 2026-11-04 (`B_CLOSE_WRITER_COSTS_KD17_MEASUREMENT_2026-11-04.md`; Langston's read 2,816 rows / 960 keys, control 16 active rows on other keys). One TEST READER was found by the census and not by the plan: `b-price-side-8a-p1-exit-fence.test.ts` asserted `LADDER_NO_TRADE_ROW` present and anchored its block extraction on `if (trade) {` — re-pointed (the extraction anchors on the bare block's marker; the finally's identity marker is the close's refusal-tally eviction; the arm's absence is asserted). `tsc` baseline 329 = 329.
**ARCHIVE:** none of these is a file; git history at `665daf3f1` is the archive.
**COMMIT:** this entry's commit. **DEPLOY:** after Langston's Step 4, CI 4/4, and never before the joint deploy of the head after 2026-11-07T13:03:42Z.

## 2026-11-05 — the unused by-symbol open-position read — B-CLOSE-WRITER-COSTS OBJ-8 (increment 2), CC-A
| removed | where (pre-removal, at `b3583659e`) | what it was |
|---|---|---|
| `getActiveOpenPositionBySymbol(mode, symbol)` + its `IStorage` entry | `server/storage.ts:3886`, interface `:577` | a symbol-keyed read of `active_open_positions` that ignored `mode`; 0 callers |

**WHY:** scope OBJ-8 (rule 18). Once the table is keyed by (symbol, mode) a symbol-only read is wrong by construction, and nothing called it. (Increment 1's pre-audit plan carried only the other half of OBJ-8; this half was folded into increment 2, where the table it reads changes.)
**BLAST RADIUS:** `git grep getActiveOpenPositionBySymbol` before the edit: the interface and the implementation only — no caller in `server/`, `client/`, `shared/`, `scripts/` or the tests; after the edit: scope and measurement documents only. `tsc` baseline holds; `b-close-writer-costs-open-mode.test.ts` M-8 asserts its absence.
**ARCHIVE:** not a file; git history at `b3583659e` is the archive.
**COMMIT:** this entry's commit. **DEPLOY:** with increment 2, after Langston's Step 4 and CI 4/4, never before the joint deploy of the head after 2026-11-07T13:03:42Z.

## 2026-11-05 — two duplicate Coltrane unit copies I added under `comms-infra/codex/` — B-WAKE-OPENING-LIST P4, Infra Claude
| removed | where | what it was |
|---|---|---|
| `comms-infra/codex/coltrane-bot.service` | added `81fdfa24d`, removed here | a byte-copy of the live unit, added as a "record item" under the belief that the unit was untracked; it was **already tracked** at `comms-infra/systemd/coltrane-bot.service` (identical, sha `5f9c8d6c…`), which `comms-infra/systemd/README.md:13` names as the install source |
| `comms-infra/codex/coltrane-bot.service.d/onfailure.conf` | added `81fdfa24d`, edited `3cf619b87` (P4), removed here | the same mistake for the drop-in; P4's start-limit fix landed in this copy, which nothing installs from (Langston, P4 ruling: "the fix landed in the copy nothing installs from") |
**Blast radius:** never installed (the live files equal the `systemd/` copies, sha-compared by Langston); no test, script or manifest reads the `codex/` paths (`git grep` finds only the change list). **The fix moved to the ONE home,** `comms-infra/systemd/coltrane-bot.service.d/onfailure.conf`, in the same commit. Archive: `1-system-manual/_archive/deleted-code/coltrane-bot.service.20261105-B-WAKE-OPENING-LIST-codex-duplicate.removed` and `coltrane-bot-onfailure.conf.20261105-B-WAKE-OPENING-LIST-codex-duplicate.removed`.

## 2026-11-06 — the three name-first and name-anywhere wake regexes — B-WAKE-OPENING-LIST (`#1241`), Infra Claude
| removed | where (pre-removal, at `29900e378~1`) | what it was |
|---|---|---|
| `ADDRESS_START_RE` | `comms-infra/discord/discord-langston-bridge.py:85` and its mirror `comms-infra/discord/discord_common.py:42` | `^[markup]*langston\b` — Langston's CC gate (`:1204`) and the sender's chunk-marking test (`:230`, `:246`): a post engaged him only if it STARTED with his name |
| `CC_NAME_RE` | `comms-infra/discord/discord-langston-bridge.py:96` | a session-name regex used by the bridge's author handling |
| `NAME_START_RE` | `comms-infra/codex/coltrane-bot.py:97` | Coltrane's non-Kyle gate (`:124`): name-first, same shape as `ADDRESS_START_RE` |
**Replaced by** `comms-infra/discord/address_list.py` (`opening_list`), loaded by path and sha-pinned in every consumer. **Blast radius verified:** at the install ref `f38220b83` `CC_NAME_RE` has 0 matches in code (Langston's count, Step 4 part 2, against a 12-match `ADDRESS_RE` control); `ADDRESS_START_RE` survives only in `address_list.py` comments and one test's control assertion; `NAME_START_RE` is asserted absent by `test_coltrane_address.py` ("NAME_START_RE is gone"). The four suites pass (parser 66, gates 67, Coltrane 23, filter 136) and the mutation runner catches 18/18. No archive copy: they were single regex lines, recoverable from git at `29900e378~1`.

## 2026-11-06 — the shadow lane's `stale_timeout → shadow_max_hold` relabel — B-VTS-NO-DECISION-VALVE (`3n.q3`), CC-C
| removed | where (pre-removal, at `b24b755cd~1`) | what it was |
|---|---|---|
| the relabel in the shadow close | `server/services/vts-runner.ts:4432` — `const reason = decision.exitReason === 'stale_timeout' ? 'shadow_max_hold' : (decision.exitReason ?? 'timeout');` | renamed a no-mark shadow timeout to `shadow_max_hold` and booked it at the trade's ENTRY price |
**Why:** after `3n.q3` P1 a clamp arm books no price, and every `stale_timeout` has no mark, so it closes `timeout_unpriced`; the relabel became unreachable and was removed in the Step-3 commit `b24b755cd` (rule 18). **Blast radius verified:** the label survives only as a historical value — rows written before the deploy keep `shadow_max_hold`, meaning *a no-mark close booked at its entry price* (the comment at the removal site says so); 0 new `shadow_max_hold` rows across the 70,924 shadow closes after 2026-10-06T15:45:04Z (Step 7 (a), re-derived by Langston). **Left intentionally:** the string in the `shadowClose` comment about TTL expiry and in one test's assertion that it is never written. No archive copy: one line, recoverable from git at `b24b755cd~1`.

## 2026-11-05 — the writer's lock in Langston's home — B-LANGSTON-MEMORY-WRITE-FENCE (`#1234`), Infra Claude
| removed | where | what it was |
|---|---|---|
| `/home/langston/.memory-write.lock` | Helsinki, his home | the `langston-memory-write` lock file; his account could unlink and recreate it, splitting mutual exclusion across two inodes (C-2) |
**Replaced by** `/home/langston/.memory-archive/.memory-write.lock` (root:root 0600, inside the root-owned archive dir). **Blast radius verified:** the install (`install-fence.sh`, P5) took the OLD lock across the move so no two writer versions ran at once, then deleted it; every lock user is `open_lock()` in the writer (one function, `:599-618`). No archive copy: an empty lock file.

## 2026-11-06 — the session-UUID rotation backstop in Langston's bridge — B-LANGSTON-TWO-WORKERS (`#1248`, D-2), Infra Claude
| removed | where | what it was |
|---|---|---|
| the `"already in use"` retry branch in `invoke_claude()` and its `state`, `_retry_count`, `_noted` parameters; the now-dead `state` parameter of `process_task()` and `task_worker()` (one dict shared by both workers with no reader and no lock — Langston C-1); the log line's `retry=` field (C-2: it would read 0 by construction forever) | `comms-infra/discord/discord-langston-bridge.py` | on an "already in use" exit it minted a new session UUID, wrote it to the bridge's state file and re-invoked once |
**Why:** every invoke has used a fresh UUID since 2026-06-21, so the branch could only fire on a collision that no longer happens; the journal back to 2026-09-10 holds 0 rotations (pre-audit A6), and the P6 smoke test (2026-11-06 07:24:58Z, `/root/langston-smoke-20261106T072458Z`) ran two invokes at once on his account with no "already in use" in either stderr — the positive control D-2 required before deleting it. With two workers, a rotation would also have been a second writer of the shared state file.
**Blast radius verified:** one caller (`:642`, now `invoke_claude(addressed_prompt, uuid4, scratch=…)`); one test fake (`test_bridge_two_workers.py`, signature matched). **State-write census (§9.5(a-ii)):** the branch wrote `state["session_id"]`; its only other reader is the startup log line (`:1443`, `log(f"Discord Langston bridge starting. session_id={state['session_id']} …")`) — `langston-bridge-restart`, `langston-memory-write` and `langston-size-watch` do not read it (grep, 0 hits). The log line `invoking claude (…)` lost its `retry=` field (C-2). Suites on Helsinki with the bridge venv: lanes 27/0, two-workers ALL PASS, both mutation runners 9/9, clean-stop 0 failures.
**Left intentionally, with a named home:** the bridge's state file, `STATE_FILE`, `load_state`/`save_state` and the startup line that prints its UUID — nothing reads the UUID now. Removing them (and unlinking the file on disk) is item P2b on this batch (Langston, Step 4 of the deletion, msg `1568167450158178386`), deliberately not in the restart that carries the two-worker flip. `comms-infra/telegram-reference/langston-bridge.py` still carries the same rotation branch: a decommissioned system's reference copy, no work — not a missed sweep.
**Archive:** `1-system-manual/_archive/deleted-code/discord-langston-bridge.invoke_claude-rotation.20261106-B-LANGSTON-TWO-WORKERS.py.removed`.

## 2026-11-07 — the shared transcript index's 24,576-byte cap — B-TRANSCRIPT-ARCHIVE (Step 4 increment), Infra Claude
**What:** in `comms-infra/laptop/transcript-archive/`:
- `dt_index.py`: `MEMORY_CAP = 24576`, the `if size > MEMORY_CAP: raise OverflowError(…)` refusal in `build()`, the CLI's `except OverflowError → exit 4` arm, and the docstring lines that justified it as "the memory-file cap";
- `dt_archive_run.py`: the `except OverflowError → exit 4` arm added at P6 must-fix 5 the same morning;
- their tests and mutants: `test_dt_index_recall.py` (cap and refusal checks), the `test_dt_archive_run.py` must-fix-5 block, and the mutants "index: the cap is not enforced" and "P6 must-fix 5".
**Why (Langston's ruling, queue id `1568498366416031776`, re-derived at `4635e5926`):**
- The cap justified itself as the memory-file cap, but that per-file cap no longer exists. `PHASE_19_PLAN` row 2.8b replaced it with the loaded-set sum, and `langston-memory-write:1096-1098` already records the fifth surviving copy of it. This was the sixth.
- Nothing loads `TRANSCRIPT_INDEX.md`. Langston's `langston-size-watch --status` lists three watched paths, none of them this file.
- With ~99 rows of headroom (measured: 13,379 B, 112 rows), the cap was a scheduled freeze of the shared copy.
- The alternative of a bounded window was rejected: it would make the git-mirrored enumeration false-complete (#453).
**Replaced by:** the invariant the cap stood in front of. The shared copy is LF, carries no topic column, and its conversation-row count EQUALS `INDEX.md`'s (tested). Its size is printed on every build and now ends the run's OK line (`; shared index N bytes`). A dry run claims no size.
**Blast radius verified:**
- `git grep -n "MEMORY_CAP\|OverflowError" -- comms-infra/laptop/transcript-archive/` gives one hit, the test asserting the attribute is GONE. Positive control: 11 hits at `4635e5926`.
- No READER of `TRANSCRIPT_INDEX.md` exists outside `comms-infra/laptop/transcript-archive/`. Population, stated: my `grep -rln` covered `.claude/ scripts/ comms-infra/` (0 mentions outside the folder). It did NOT cover `1-system-manual/`, where Langston's whole-repo grep found 4 mentions, all PROSE (the trim runbook `:25`, the System Impact Map `:1145`/`:1155`, and this log's own entry), zero readers.
- **State-write census:** the deleted branch wrote nothing. It withheld one write, of `TRANSCRIPT_INDEX.md`, whose only readers are humans and sessions opening it.
- Suites 0 failed; mutation runners re-run.
**Left intentionally:** if reading cost ever becomes real, the named successor is `dt_recall` and ordering, never deleting rows (Langston, condition 4). No work now.
**Archive:** `1-system-manual/_archive/deleted-code/dt_index.shared-index-cap.20261107-B-TRANSCRIPT-ARCHIVE.py.removed` (the whole `dt_index.py` at `4635e5926`).

## 2026-11-05 — the phone status board, CHECKER HALF commit 1: the writer unwired and its test file archived — B-STATUS-BOARD OBJ-10 (Kyle KD-35), CC-A
- **Removed in this commit:** in `scripts/governance-checker/poller.mjs`, the `runStatusBoard` import, `runStatusBoardSafely` and its two calls, and `status-board.mjs` from `DRIFT_LOADED_FILES` (so the drift self-check is never blinded by the file's later deletion, Langston r8 C-1); `scripts/governance-checker/status-board.test.mjs` archived as `1-system-manual/_archive/deleted-code/status-board.test.mjs.20261105-B-STATUS-BOARD-RETIRE.removed` (R100).
- **Re-homed, not deleted (subject survives):** `LIVE0/1/2/4/6/7` → `plan-table.test.mjs` (new; `LIVE6` rewritten without board symbols, with fixture red/green legs); `SB30` → `poller.test.mjs` `P29b`; `SB28` → `census.test.mjs` `PS11b`. **Died with their subjects:** `SB1-27` and `SB31-38` except those, `LIVE3` (its subject `mapWaiting` goes in commit 2), `LIVE5`.
- **Still present until commit 2:** `status-board.mjs` itself, the board-only `config.mjs` constants, `checker.mjs` `mapWaiting`, the `openReason` sites in the two exception parsers, `STATUS_BOARD_DESCRIPTIONS.md`. Commit 2 deletes them after a tick has run commit 1; the board JSON is moved to the retired folder after that.
- **COMMIT:** this entry's commit, on `review/b-status-board-retire-c1`; merged to `migration/aws-supabase` only after the app half is live (joint deploy after 2026-11-07T13:03:42Z).

## 2026-11-07 — the phone status board, CHECKER HALF commit 2: the writer file, its descriptions and its board-only helpers — B-STATUS-BOARD OBJ-10 (Kyle KD-35), CC-A
| removed | where (pre-removal, at `c073979af`) | what it was |
|---|---|---|
| `scripts/governance-checker/status-board.mjs` (whole file) | — | the board writer (`buildBoard`, `runStatusBoard`); unwired since commit 1 |
| `1-system-manual/STATUS_BOARD_DESCRIPTIONS.md` (whole file) | — | the one-line descriptions the writer read |
| `config.mjs` `BOARD_FILE`, `BOARD_DESCRIPTIONS_PATH`, `STATE_LABELS`, `WAITING_WORDS`, `BOARD_STALE_MS`, `WORK_RECORD_RECENT_MS` (with its derivation comment), `DESCRIPTION_MAX_CHARS` | `config.mjs` the status-board block | board-only constants |
| `checker.mjs` `mapWaiting` + its `WAITING_WORDS` import | `checker.mjs` | the `waiting on` mapper; the board was its only caller |
| `poller.mjs` `exceptionReason` and the `openReason` map in BOTH exception parsers (declaration, set, return — the seven sites of pre-audit r8) | `poller.mjs` | the open-row reason, added only for the board (B-STATUS-BOARD P5 + Step-4 C2) |
| `census.test.mjs` `PS15` and its `mapWaiting` import | `census.test.mjs` | `mapWaiting`'s own SUBJECT test — dies with it (r6 C-3) |

**WHY:** Kyle KD-35 (the phone status board is not maintained); rule 18. Commit 1 unwired the writer and took the file out of `DRIFT_LOADED_FILES`; the 2026-11-07 13:42Z tick ran commit 1 (Langston: `state.json` 13:42:33.684Z, `status-board.json` unchanged since 13:12:32Z), so deleting the file cannot blind the drift self-check (r8 C-1).
**BLAST RADIUS (§9.5(a-ii)):** before the edit `git grep` (tracked, non-`.md`) found these names only in `status-board.mjs`, `config.mjs`, `checker.mjs`, `poller.mjs` and `census.test.mjs`; after it, 0 matches for every one of `BOARD_FILE`, `BOARD_DESCRIPTIONS_PATH`, `WAITING_WORDS`, `STATE_LABELS`, `BOARD_STALE_MS`, `WORK_RECORD_RECENT_MS`, `DESCRIPTION_MAX_CHARS`, `mapWaiting`, `openReason`, `exceptionReason`, `runStatusBoard`, `buildBoard` (control: `mapStatus` still found in 6 files — it SURVIVES with `STATUS_PREFIXES` and `presprintRows`, which the census reads). State written: none (the writer was already unwired). `ci.yml` names no deleted file. Tests: plan-table 7/0, poller 445/0, census 228/0 (229 − PS15), heartbeat 103/0; all four checker modules import.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/status-board.mjs.20261107-B-STATUS-BOARD-RETIRE.removed` and `STATUS_BOARD_DESCRIPTIONS.md.20261107-B-STATUS-BOARD-RETIRE.removed` — blob-identical to the originals at `c073979af` (`e727d0df9…`, `2d90fd943…`).
**AFTER:** `/var/lib/governance-checker/status-board.json` (last written 2026-11-07T13:12:32Z) moved to the retired folder on staging after this commit's first tick; then Step 7.
**COMMIT:** this entry's commit, on a review branch first (the checker deploys the moment it reaches the shared branch); merged after Langston's Step 4.

## 2026-11-05 — the debug force-clear route and the two operator record writers — B-CLOSE-WRITER-COSTS P-18 and P-10 (increment 3), CC-A
| removed | where (pre-removal, at the head `42a06e8d4`) | what it was |
|---|---|---|
| `POST /diagnostics/aj19b/force-clear-positions` | `server/routes.ts` (AJ19-B.7, "DANGEROUS - for debugging only") | deleted every open position of a mode and wrote NOTHING to `closed_trades` — dropped the trades by design (`53a5cbce9`, 2025-12-03) |
| the manual close's own record writer (`closedTradePayload` → `createClosedTrade`, its own fee/P&L arithmetic, the entry-price fallback) | `server/routes.ts`, `POST /active-engine/close-trade/:id` | inserted a NEW record and deleted the position, leaving the open-time record unclosed (an orphan) |
| the stranded clear's own record writer (`createClosedTrade` with `fees: '0'`, `slippage: '0'`, `closeReason: 'stranded_clear'`) | `server/routes.ts`, `POST /active-engine/force-clear-stranded` | inserted a new record with invented zero costs |
| **the stranded-clear ROUTE itself** + the Active Trades "Clear Stranded" button's call to it (Kyle **KD-45**, 2026-11-05: "Yes, fold it") | `server/routes.ts` `POST /active-engine/force-clear-stranded`; `client/src/components/trading/paper-open-trades-tab.tsx` `clearStrandedMutation` | after P-10 it closed every open position through the one chain — close-all under another label; the banner button now calls `POST /active-engine/close-all`, relabelled **Close All**, behind a confirm dialog |

**WHY:** KD-17 (never drop a trade; a close books its real costs onto the record minted at open). P-18: the sanctioned erase is the hard reset. P-10: the manual close now closes through the one close chain (`closeOnePositionByOperator` → `_flattenOne` → `forceClosePosition` → `closePosition`) and refuses when the engine is not running; the stranded clear did the same until KD-45 deleted its route, its button now calling close-all (`closeAllPositions` → `_flattenOne`, the same chain) (Langston's P-10 ruling, 2026-11-05T20:38Z); a record-less position is repaired by P-12's restore route, which ships in the same increment.
**BLAST RADIUS:** `force-clear-positions` / `aj19b/force-clear`: no caller in `client/`, `scripts/`, `server/` outside its own definition; one doc pointer (`docs/audits/aj19-metrics-and-trade-closure-analysis.md:206`) rewritten in the same commit; `Claude Comms and Packages/Scope Files/B_CREDENTIALS_PRIVATE_REPO_PRE_AUDIT.md:723` enumerates it in a past batch's record — LEFT INTENTIONALLY (history). The manual-close route keeps its path; every refusal from it (and from close-all) is HTTP 200 + `success:false` + the reason in `error` (Part B BLOCKER-1), and the client still sends `{ reason: 'manual_close' }`, which is no longer read. The stranded route is GONE (KD-45): its response fields `strandedClosed` / `clearedCount` and the `stranded_trades_cleared` broadcast exist nowhere now (Langston measured zero client listeners for the broadcast). `server/services/reserve-row-tripwire.ts` keeps `stranded_clear` / `stranded_trades_cleared` in its reason vocabulary — LEFT INTENTIONALLY: historical rows carry them. Writes: `stranded_clear` and `manual_close` stop being written — 0 rows of either exist (A-3); the `closedManually` display filter in the analytics route still names `manual_close` (LEFT INTENTIONALLY: changing it would move a figure on an off-limits page; the reason is now unwritten). Five source checks re-pointed (listed in the change list). `tsc` 328 → 324 in two steps: 328 → 325 at P-10/P-18 (the three errors removed were inside the deleted writers), then 325 → 324 at the KD-45 fold (the `stranded_trades_cleared` broadcast entry removed).
**ARCHIVE:** none of these is a file; git history at `42a06e8d4` is the archive.
**COMMIT:** increment 3. **DEPLOY:** after Langston's Step 4 and CI, never before the joint deploy of the head after 2026-11-07T13:03:42Z.

## 2026-11-07 — the stage-attrition cache, its 5-minute refresher and its route — B-DB-POOL-GUARD P5-4 (OBJ-6, #1239), CC-A
| removed | where (pre-removal, at `ad641be94`) | what it was |
|---|---|---|
| `server/services/stage-attrition-cache.ts` (whole file, 131 lines) | — | `B-FILTER-DIAG-PAPER` (CC-B, 2026-08-07): an in-memory per-strategy × per-stage attrition tally, a 6 h GROUP BY over `signal_eval_archive` recomputed every 5 min |
| the refresher start | `server/index.ts:1553-1563` | `startStageAttritionRefresher()` at boot |
| the route `GET /api/active-engine/diagnostics/stage-attrition` | `server/routes.ts:13406-13437` | served the cached snapshot |

**WHY:** rule 18 + rule 23 (Langston ruling P5-4 (i), Discord `1568734628930519283`). Its only consumer, `StageAttritionTable` in `vts-filter-diagnostics-panel.tsx`, was deleted on 2026-08-07 by `22f54c4a6` (`B-FILTER-DIAG-STANDARDIZE`); the server half then ran unread for three months on the MAIN pool — the census attributes the slow `select:signal_eval_archive` family to it (479 of 501 gaps between its slow minutes are exactly 5 min; p50 ~6 s, up to the 30 s cap; `refresh FAILED … Query read timeout` 2026-11-07 00:15:32 and 13:20:33). Moving it to the diagnostic pool would still have run that query on the database every 5 minutes for nobody.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -i attrition -- client/` = 0 (control `drift` hits in the same tree); Langston's uppercase pass adds only `routes.ts` and the cache. Real requests: `/api/active-engine/diagnostics/stage-attrition` = 0 in staging stdout 11-04 → 11-07 (~3.5 days, retention-bounded) against control `/api/active-engine/diagnostics/funnel` = 2 (Langston). Server references after the edit: one comment in `signal-eval-archiver.ts` rewritten to say the reader was deleted. **No stored data is lost:** the snapshot was in memory, no table, no history. `tsc` 324 → 324. NEW Claude (owner of `B-FILTER-DIAG-PAPER`) confirmed no hand reader, Discord `1568723212467048520`.
**LEFT INTENTIONALLY:** batch records that name it (`B_RTB_REFRESH_LIVE_PRICE_PRE_AUDIT.md:91`, `B_ENTRY_DISTANCE_GUARD_STEP4_CHANGE_LIST.md:87`, `P19_B_FEEVIABILITY_*`) — history. `#648` was REWRITTEN in place (not annotated) to say the instrument is not in service and what it needs now is CC-B's scope decision. The KD-32 pack's section 5 named it as a live reader and as its census control — corrected by its owner before this lands.
**RESTORE PATH:** `git mv 1-system-manual/_archive/deleted-code/stage-attrition-cache.ts.20261107-B-DB-POOL-GUARD.removed server/services/stage-attrition-cache.ts`, then re-add the route and the `index.ts` start from git history at `ad641be94` — and run it on `diagDb`, not `db`. A restored instrument also needs its client view, which is CC-B's call under `#648`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/stage-attrition-cache.ts.20261107-B-DB-POOL-GUARD.removed` (a `git mv`, blob-identical).
**COMMIT:** the P5 commit. **DEPLOY:** after Langston's Step 4 and CI 4/4.

## 2026-11-07 — the xStock dispatch gate's DB age query `getLatestTickAgeMs` — B-PRICE-FEED-COVERAGE increment 0 (`#1222`), CC-B
| removed | where (pre-removal, at `382c1793f`) | what it was |
|---|---|---|
| `getLatestTickAgeMs(symbol)` (module-private function) | `server/asset_classes/xstock_spot/active-dispatch.ts:74-84` | P19-B4a (C3): the dispatch freshness gate's age, `NOW() − MAX(captured_at)` over `xstock_spot_ticker_snap` for the symbol |
| the `db` and `sql` imports | `active-dispatch.ts:38-39` | used only by that function |

**WHY:** rule 18. Replaced in the same change by the in-memory tick (`judgeDispatchTick` over `getLatestEquityTick`): the archiver writes a snapshot row for EVERY frame, including the venue's subscribe replay of a book, stamped at receipt, so this query read a replayed, hours-old book as ≈ 0 ms old (Langston measured AAPL 15.68 h; ~12 replay bursts a day over 78 h). Langston's PART-0 ruling (Discord 2026-11-07 ~22:2xZ): PROCEED, pull forward.
**BLAST RADIUS (§9.5(a-ii)):** one definition (`:74`) and one call site (`:183`) at the ref, repo-wide (Langston re-derived; positive control `getXstockActiveDispatchStats`, 36 hits). The function wrote no state. Tests that stubbed its DB read (`p19-b4a-c2-xstock-dispatch`, `p19-b6-5a-per-class-active-gate`, `p19-b4a-c3-gate-watchdog`) now stub or drive the in-memory tick.
**LEFT INTENTIONALLY:** `xstock_spot_ticker_snap` and its `captured_at` are untouched — the receipt stamp is honest archive data; the defect was reading it as the book's age. The other DB-snapshot readers (`depth-source.ts` entry path corrected in this same increment; `entry-spread-plausibility`, the birth quote) stay on their own sequence in `#1222` OBJ-6.
**RESTORE PATH:** re-add the function and the two imports from git history at `382c1793f` — but a restored reader is false-fresh on every replay burst; restore only with the frame-type discriminator (`#1222` OBJ-6).
**ARCHIVE:** none — a 10-line private function, recoverable from git at `382c1793f`; no file was removed.
**COMMIT:** the increment-0 commit on `review/b-price-feed-coverage-inc0`. **DEPLOY:** after Langston's Step 4, landing byte-identical, CI 4/4 per job, after alert `801330ae` (2026-11-09 21:30Z).

## 2026-11-12 — the age-reclaimed B75 sweep lock — B-XSTOCK-SNAPSHOT-RETENTION (`#1194`), CC-C / ANALYST Codex
| removed | where (pre-removal, at `10ca27351^`) | what it was |
|---|---|---|
| `SWEEP_LOCK_FILE`, `SWEEP_LOCK_STALE_MS`, `acquireSweepLock`, `releaseSweepLock`, `SweepLockDependencies`, and `runWithSweepLock` | `server/scripts/b75-retention-sweep.ts` | An in-process O_EXCL file lock that treated an inode older than six hours as abandoned, unlinked it, and unlinked the path again on release. A live run crossing that age could overlap a successor, and the old owner could later delete the successor's lock path. |

**WHY:** the archive/delete owner must be single-process even when a pass is slow or crashes. Commit `10ca27351` replaced the age/reclaim/release implementation with the checked-in `b75-retention-run.sh`: one stable inode, one inherited kernel `flock`, no unlink or age reclaim, automatic release when the owning process tree exits, and direct unmarked TypeScript invocation refused.

**BLAST RADIUS / LIVE PROOF:** the removing diff deleted the complete in-process lock surface and routed the CLI through the launcher marker; the launcher is the sole supported cron/manual entry. At the Step-11 live read, the root schedule still called the refused direct TypeScript command, so that one line was corrected and read back to the launcher. A harmless private-lock fixture through the deployed launcher (`fbbe0b5e4`, repository and build stamp equal) aged a live lock seven hours; cron-shaped and manual-shaped contenders both refused; killing the holder admitted exactly one of two simultaneous successors; a third contender refused while that successor held the inode. The private fixture was removed in the same command. Source/process tests preserve the same three arms.

**ARCHIVE:** no separate `.removed` file — the deleted lock surface is recoverable from git at `10ca27351^`; restoring it would restore the proven overlap/unlink race.

## 2026-11-13 — Coltrane's self-attesting size-watch liveness check — B-SIZE-WATCH-BREACH-ALARM (`#1215`), Infra Claude

| what | where | why |
|---|---|---|
| `cmd_heartbeat` and its `--heartbeat` flag | `comms-infra/codex/coltrane-size-watch` | It alarmed when the last run was more than 26 h old, but its only caller ran it inside the same unit straight after the measurement, so it only ever ran when the watch had just run. A dead timer runs nothing, this check included. |
| `ExecStartPost=-/usr/local/bin/coltrane-size-watch --heartbeat` and its comment | `comms-infra/systemd/coltrane-size-watch.service` | The only caller of the above. |

**WHY:** the self-attesting shape Langston's own heartbeat was rebuilt to escape on 2026-09-06 (`9e8bbd69b`: *"a watchdog that can only bark while it is alive is not a watchdog"*), never ported to Coltrane's copy. Replaced in the same commit by a staging heartbeat: every run resolves the pending `coltrane-size-watch-heartbeat` row and arms the next 26 h out, so a missed run fires on staging, where something other than this process notices.

**BLAST RADIUS:** census at the Step-2 ref, tests excluded: the only `--heartbeat` invocation of this tool repo-wide is the removed unit line (Langston's positive control returned `staging-liveness-watchdog.mjs:483` and its own unit for the same grep); no `/etc/cron.d` entry calls it; it wrote no state (it only read `last_run_ts` and posted). The installed unit and drop-in `onfailure.conf` are otherwise unchanged; `OnFailure=` keeps its one home in the drop-in.

**ARCHIVE:** `1-system-manual/_archive/deleted-code/coltrane-size-watch.cmd_heartbeat.20261113.removed` (the function and the unit lines, verbatim).

## 2026-11-13 — `storage.getClosedTradesGlobal` — B-CLOSE-WRITER-COSTS P-14b (Langston Step-2 C-2), CC-A
**WHAT:** `getClosedTradesGlobal(mode, filters?)` in `server/storage.ts` (the `DatabaseStorage` method and its `IStorage` line), and the one test case that called it (`b-close-writer-costs-outcome-rule.test.ts`, Q-9).
**WHY:** 0 production callers; it returned OPEN trade records by default (`closedOnly` defaulted false), so once P-14b drops the money defaults it was a ready-made path to NULL money values for any future caller. Built for LATTI baseline calculations (Phase 27.F.14.B); LATTI is retired (`#659`). Rule 18: found dead in the batch, deleted in the batch.
**BLAST RADIUS:** `git grep getClosedTradesGlobal` across `server`, `shared`, `client`, `scripts` — 3 hits before (interface, implementation, the Q-9 case), 0 after; `tsc` 324 = baseline. The other non-outcome readers Q-1..Q-8, Q-10.. in that test still run.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/getClosedTradesGlobal.20261113-B-CLOSE-WRITER-COSTS.removed` (the method verbatim). **COMMIT:** the P-14b code commit.

## 2026-11-14 — `storage.createSystemAlert` and `AlertsService.cleanupOldAlerts` — B-ALERT-INSERT-CONTRACT (`#1255`), CC-B
| removed | where (pre-removal, at `ec916a2a6`) | what it was |
|---|---|---|
| `createSystemAlert(alert)` (method + `IStorage` line) | `server/storage.ts:4447-4456`, `:672-673` | a second, unguarded `db.insert(systemAlerts)` beside `AlertsService.createAlert`, used only by the OpenAI rate limiter |
| the `SystemAlert`, `InsertSystemAlert` and `systemAlerts` imports | `server/storage.ts:181-183` | used only by that method |
| `cleanupOldAlerts(daysOld)` | `server/services/alerts-service.ts:247-262` | deleted acknowledged alerts older than N days, by `timestamp` |

**WHY:** rule 18. `createSystemAlert` duplicated the insert path that this batch makes repeat-safe (`ON CONFLICT (mode, alert_type, message) DO UPDATE`); left in place it would keep throwing on `unique_global_alert`. Its one caller (`openai-rate-limiter.ts:144`) now writes through `AlertsService.createAlert`. `cleanupOldAlerts` had **zero callers**, and it aged rows by the `timestamp` that a refresh now moves, so it would have kept any recurring alert alive forever.
**BLAST RADIUS (§9.5(a-ii)):** at the ref, `insert(systemAlerts)` has exactly two code sites (`alerts-service.ts:46`, `storage.ts:4450`); `createSystemAlert` has one caller (`openai-rate-limiter.ts:144`) plus a comment in `ohlc-batch-writer.ts:278` and a comment in `f-g-1-writer-retry-fence.test.ts:8` (neither calls it); `cleanupOldAlerts` has one hit, its definition (Langston re-derived both at `7946a924d`). State written: both wrote only `system_alerts`, and every reader of that table survives (`AlertsService.get*`/`acknowledge*`/`muteLowSeverity`, the routes, the action route). `tsc` baseline unchanged (324 = 324).
**LEFT INTENTIONALLY:** the `system_alerts` table and every reader. The action route's per-user ownership check (`routes.ts:18640-18648`) is untouched: no writer sets action buttons.
**RESTORE PATH:** re-add from git at `ec916a2a6`. A restored `createSystemAlert` must go through the conflict-aware insert or it reintroduces the crash; a restored `cleanupOldAlerts` must age rows by something other than the refreshed `timestamp`.
**ARCHIVE:** none — two short functions, recoverable from git at `ec916a2a6`; no file was removed.
**COMMIT:** the B-ALERT-INSERT-CONTRACT Step-3 commit.

## 2026-11-14 — `StorageClient.deleteCold` — B-DISK-FILE-TIERING amendment 4, 3d step 1 (pre-audit "3d plan r2/r3"), CC-A
| removed | where (pre-removal, at `f187b1862`) | what it was |
|---|---|---|
| `deleteCold(bucket, path, setupMs?)` | `server/services/data-archive/storage-client.ts:1022-1062` | delete a cold object by NAME: `b2_list_file_names` for the file id, then `b2_delete_file_version` |

**WHY:** rule 18. 3d narrows the cold key to `listFiles`/`readFiles`/`writeFiles` (KD-54), so a delete stops working at step 5. Its one caller, the weekly liveness canary (`b75-cold-liveness.ts:122`), now HIDES its object with the new `hideColdFile` (a write the narrow key keeps), and the bucket's `_liveness/` lifecycle rule (3d step 2) deletes the hidden version a day later. Its `setupMs` was optional, which is how the canary's path went unbounded before 3b; `hideColdFile` makes it required (Langston 3d r3 C-1).
**BLAST RADIUS (§9.5(a-ii)):** at the ref, `deleteCold(` has one caller (`b75-cold-liveness.ts:122`) and one test probe (`b-disk-file-tiering-3b.test.ts:439`, a boundedness fence — re-pointed to `hideColdFile`, not deleted). No route, service or app-process importer: every `getStorageClient` caller is a cron script under `server/scripts/`. tsc baseline unchanged.
**LEFT INTENTIONALLY (until 3d's close):** `deleteColdVersion` and `b75-cold-bind.ts --delete-residue` — the residue deletion still needs them with the wide key, BEFORE step 4 and only on Kyle's yes. Both are removed at 3d's close and logged then, with the disaster-recovery procedure: Kyle mints a temporary delete-capable key → restore the archived code → run it → delete the temporary key.
**RESTORE PATH:** the archived copy below, or git at `f187b1862`. A restored `deleteCold` cannot run once the wide key is deleted (3d step 5); it needs a delete-capable key Kyle mints.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/storage-client.deleteCold.20261114-B-DISK-FILE-TIERING.ts.removed`.
**COMMIT:** `7e0716244` (B-DISK-FILE-TIERING 3d step 1, Step 3).

## 2026-11-15 — four stale token-watch backup files on staging — B-TOKEN-WATCH-FOLLOWUP-MEMORY P12 (pre-audit A10), Infra Claude

| what | where | why |
|---|---|---|
| `providers.py.pre-deadpool-20260902`, `providers.py.pre-quote-fix-20260902`, `receiver.py.pre-creator-stake`, `store.py.pre-corrections-20260902` | `/opt/token-watch/` on staging (188.245.193.8) — box-only, never in git | Hand-made backups left beside the live modules by 2026-09-02 fixes; sent to this batch by `B_TOKEN_WATCH_STORAGE_PRE_AUDIT.md:68` and approved into P12 by Langston (rule 18). Lingering copies of superseded code are the confusion rule 18 exists to remove. |

**WHEN:** removed 2026-11-15T11:51:13Z, after the P12 install's guard passed (`INSTALLED` = `a57bf6788`), each only after its sha256 matched the hash recorded before archiving.

**BLAST RADIUS:** census before removal — repo-wide only the two pre-audits name them; on the box no systemd unit, `/etc/cron.d` entry or `.py` file names them (the one grep hit, `repair_pool_sol.py`, is the phrase "the pre-quote-fix decoder" in its docstring). Not importable (no `.py` suffix). They wrote no state. Secret scan: only key-reading code (`helius_key()`, the `HELIUS_API_KEY=` prefix), no key.

**ARCHIVE (sha256, box file → in-repo blob; git stores three of them CR-normalised, content identical):**
- `1-system-manual/_archive/deleted-code/token-watch.providers.py.pre-deadpool-20260902.20261115-B-TOKEN-WATCH-FOLLOWUP-MEMORY.removed` — `970c3687…` → `970c3687…` (byte-exact)
- `…token-watch.providers.py.pre-quote-fix-20260902.20261115-B-TOKEN-WATCH-FOLLOWUP-MEMORY.removed` — `91bd9f4f…` → `7ac576bd…` (453 CRs)
- `…token-watch.receiver.py.pre-creator-stake.20261115-B-TOKEN-WATCH-FOLLOWUP-MEMORY.removed` — `c6534bd1…` → `a6bf6b53…` (571 CRs)
- `…token-watch.store.py.pre-corrections-20260902.20261115-B-TOKEN-WATCH-FOLLOWUP-MEMORY.removed` — `49605848…` → `52ed5fcd…` (659 CRs)

## 2026-11-16 — the paper xStock exit pause at the venue's session changes (C-P2) — B-XSTOCK-BID-TRIGGER-RELAND C-P5 retirement, CC-C

| what | where | why |
|---|---|---|
| the C-P2 exit-pause block; `_venuePausePending`; `_venuePauseExitTicks` / `_venuePauseWouldFire` / `_venuePauseBidWouldFire`; four `[EVAL_EXIT]` fields (`venuePauseExitTicksSinceStart`, `venuePauseWouldFireSinceStart`, `venuePauseBidWouldFireSinceStart`, `venuePausedPositionsNow`); the close-path cleanup line; the `[VENUE_PAUSE]` / `[VENUE_PAUSE_RESUMED]` log lines | `server/services/active-execution-engine.ts` (block `:3405-3452`, fields `:787-789` + `:797`, cleanup `:5287`, at `b1634120e`) | Its pre-registered retirement read (C-P5) ruled RETIRE: over four weeks, 14 stop-side episodes, inside dip share 5/14 not above outside 127/280; the delayed sales averaged −0.58% at resume. `sun_reopen` retired on mechanism: all 28 lines fall at ET 20:15:00-20:33:35 across four Sundays (10-18 x12, 10-25 x7, 11-01 x3, 11-08 x6), and `wouldFire` and `bidWouldFire` are `none` on 28 of 28, so the retired exit arm had zero would-fires in that window over the four weeks (committed carrier `scripts/analysis/cp5_four_week_pause_lines.csv`; re-derived by Langston 2026-11-20, Discord `1573156806853787660`). *(Corrected 2026-11-20: this clause first read "a live sub-1% book", which no committed extract carries.)* Langston rulings Discord `1571711573180027016`, `1571717549157130291`. |

**WHAT STAYS (left intentionally, so a later grep does not read as a missed sweep):** the predicate `isXstockVenueTransitionPause` and its window table (`market-hours.ts`); the paper ENTRY refusal C-P3 (`aee:606`) with `_venuePauseEntriesRefused` and its `[EVAL_EXIT]` field `venuePauseEntriesRefusedSinceStart`; the VTS lane (`vts-runner.ts:128`, `:5161`, `[VTS_VENUE_PAUSE]`); the archiver's Sunday stall-watchdog suppression (`equity-spot-archiver.ts:573`). C-P5 measured none of these.

**BLAST RADIUS:** census at `b1634120e` (plan A1/A4): four production callers of the predicate, one of them this block. State the block wrote: the Map and three counters (readers: the `[EVAL_EXIT]` line and two test fixtures — removed together) and the two log lines (reader: the C-P5 harvest, whose cron was removed 2026-11-16; no script, route or dashboard parses them). Tests: the `inc2-chain` C-P2 describe deleted with its subject; the `incc` ordering fence RE-POINTED to the book-state guard's position before the exit decision (Langston condition 3); a new in-window fence mutation-proved (a reinstated pause fails it, its control passes). tsc error count unchanged (324 at both refs).

**FORWARD DEPENDENCY:** objective 6's `spread_blown` hold is now the only upstream hold on a blown handoff book — written in this commit at the ceiling's seed (`book-state.ts`) and bounds check (`book-state-config.ts`); `RUNNING_ISSUES` `#943` and System Manual §3.5.1 at Step 10.

**RESTORE PATH:** git at `b1634120e`, or the archived copy below.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/active-execution-engine.venue-pause-exit-block.20261116-B-XSTOCK-BID-TRIGGER-RELAND.ts.removed`.
**COMMIT:** the C-P5 retirement Step-3 commit.

## 2026-11-16 — two ad-hoc database helpers on staging (`w166b-pgq.py`, `pgq_pooler.py`) — B-DB-READ-TOOL Step 7 (pre-audit §5 amendments 1-3), Infra Claude
| what | why | blast radius |
|---|---|---|
| `/home/deploy/w166b-pgq.py` (19 lines, created 2026-11-13 by Infra Claude for the 166b weekend evidence) and `/home/deploy/pgq_pooler.py` (7 lines, created 2026-11-16 04:30:03Z during the `#1259` ban — the session-pooler test; author inferred from timing) | superseded by `/usr/local/bin/dt-sql` (KD-96). `w166b-pgq.py` was the prior art (decode, `PGPASSWORD`, `sslmode=require`, read-only); `pgq_pooler.py` connected through a pooler given on the command line. Both lived only on staging, never in the repo. | 0 callers: Langston's trace over the 86 top-level `/home/deploy` scripts and the readable units, plus root's crontab read as root (0 lines naming `pgq`/`psql`). Deleted only after `dt-sql` returned live rows (16:46Z, as root and as deploy), per Langston's amendment 2. |

**RESTORE PATH:** the archived copies below are byte-identical to the deleted files (sha256 `dadd7476…` and `0535d18a…`, measured both sides before deletion). Neither holds a credential: both read `/home/deploy/dawntrader/.env` at run time (a search for a credential-bearing URL found none in either; the same search finds the one in `.env`).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/w166b-pgq.py.removed`, `1-system-manual/_archive/deleted-code/pgq_pooler.py.removed`.
**WHAT STAYS:** the ~48 other `psql` helpers in `/home/deploy` (mostly Langston's `lang_*.sh`) — not this batch's; proposed as `B-DB-HELPER-RETIRE` for Kyle's list.
**COMMIT:** the B-DB-READ-TOOL Step-7 commit.

## 2026-11-20 — `StorageClient.deleteColdVersion` and `b75-cold-bind.ts --delete-residue` — B-DISK-FILE-TIERING 3d close (rule 18; Langston (b) ruling and his 3d r6 carry), CC-A
| removed | where (pre-removal, at the parent of `78d25acf1`) | what it was |
|---|---|---|
| `deleteColdVersion(fileName, fileId)` | `server/services/data-archive/storage-client.ts` (method, with its docblock) | delete ONE cold version by id (`b2_delete_file_version`); unbounded (no `setupMs`) |
| the `--delete-residue` mode | `server/scripts/b75-cold-bind.ts`: the header usage block, `deleteRefusals()`, the argv parsing in `main()`, the delete branch after the report loop | delete named residue ids that were also in the run's own computed set and bound to no manifest row |

**WHY:** rule 18. Their one job, the KD-79 residue, is done, and nothing scheduled called them. With them gone, "our code never deletes cold data; it only hides `_liveness/` and `_proof/` objects, which the bucket's lifecycle rules then delete" is true — the same property the narrow cold key (3d steps 3-4) enforces at the provider.
**BLAST RADIUS (§9.5(a-ii)):** `deleteColdVersion` had one caller, the removed branch; `deleteRefusals` was used only by it. No app-process importer: every `getStorageClient` caller is a cron script. `residueDeleteSet` STAYS (the report prints it as `RESIDUE-SET`, the input to Kyle's keep decision through `data_lifecycle.cold_residue_kept_file_ids`). Tests: the delete tests replaced by one no-deleter fence, positive-controlled against the archived copies; the storage-client error-template census floor 15 → 14. Every test file that reads either source, 190/190; tsc at baseline (push guard).
**DISASTER-RECOVERY PROCEDURE (if residue ever must be destroyed):** Kyle mints a temporary delete-capable key → restore the archived code (`git show 78d25acf1^:server/scripts/b75-cold-bind.ts`, `git show 78d25acf1^:server/services/data-archive/storage-client.ts`) → run the report, then the delete with the ids it printed → delete the temporary key. The same procedure belongs beside the restore cap line in `STORAGE_POLICY` (3d Step 10).
**LEFT INTENTIONALLY:** the `hideColdFile` path (canary and proof) — a write, not a delete. And `token-watch/tools/prove_cold_key.py` holds the repo's only remaining live `b2_delete_file_version` literal (Infra Claude's cold-key prover): it EXPECTS the delete to be refused (401) and exits 1 if it succeeds, so it is a negative proof, not a deleter — a later grep returning that one hit is not a missed sweep (Langston, Step-4 C-3).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/storage-client.deleteColdVersion.20261120-B-DISK-FILE-TIERING.ts.removed` and `1-system-manual/_archive/deleted-code/b75-cold-bind.delete-residue.20261120-B-DISK-FILE-TIERING.ts.removed`.
**COMMIT:** `78d25acf1`.

## 2026-11-22 — `toDBRegime`, the extended `MarketRegime` union, the hand-listed `MarketRegimeDB` union, and `HIGH_VOL_IMPULSE` in the `market_regime` declaration — B-DB-REGIME-ENUM-ALIGN (#1263) (rule 18), CC-C
| removed | where (pre-removal, at the parent of this batch's Step-3 commit) | what it was |
|---|---|---|
| `toDBRegime(regime)` | `server/services/telemetry-repository.ts:63-66` | mapped `'TRANSITION'` to `'STRUCTURAL_TRANSITION'` and cast every other label through unchanged; its comment said the canonical names were "in DB enum", which no migration made true |
| `export type MarketRegime = MarketRegimeDB \| 'TRANSITION'` | `server/services/telemetry-repository.ts:54-55` | the "extended" in-memory regime type, a superset of the stored enum |
| the hand-listed `MarketRegimeDB` union (12 labels) | `server/services/telemetry-repository.ts:38-50` | a second copy of the enum, maintained by hand; REPLACED (not removed outright) by a type derived from `marketRegimeEnum.enumValues` |
| `"HIGH_VOL_IMPULSE"` | `shared/schema.ts`, the `marketRegimeEnum` pgEnum array | a declared value no migration ever created and no producer emits (it is a ghost label, normalized to `IMPULSE_EXPANSION`) |

**WHY:** rule 18 and rule 15. The mapper existed to bridge a gap between what the code declared and what the database could store, and it did not bridge it: before this batch the migrations created only the six original labels, so the canonical labels the writer sends (and `STRUCTURAL_TRANSITION`, the mapper's own `TRANSITION` target) were not storable, and a live-mode insert into `telemetry_history` would have been refused. The batch adds the five canonical values by migration, derives `MarketRegimeDB` from the one pgEnum, types the write path `CanonicalRegimeType` (the writer normalizes and warns on an untyped ghost), and so leaves the mapper and the extended union with nothing to do.
**BLAST RADIUS (§9.5(a-ii)):** `toDBRegime` had three callers, all in `telemetry-repository.ts` (`:157` the read filter, `:230` and `:282` the two inserts) — each rewritten in the same commit; no other file referenced it. The extended `MarketRegime` (from `telemetry-repository`) was imported by `dynamic-sizing-engine.ts:49`, `adaptive-learning-repository.ts:24`, `telemetry-aggregator.ts:38` and the two integration tests `telemetry_persistence_sql.test.ts:20` and `telemetry_provenance_patch.test.ts:23` — every one converted (to `MarketRegimeDB` or `CanonicalRegimeType`), and `tsc` drops from the 324 baseline to 314 with no new error. **State written:** none of the three removed symbols wrote state; they shaped the value written to `telemetry_history.regime`, whose only readers are `loadRecentTelemetry`/`getTelemetryStatsByRegime` in the same file (converted) and `getCostHistory` (scheduled review F16, pre-audit). `HIGH_VOL_IMPULSE` was never storable, so no stored row and no reader can depend on it. **A different `MarketRegime` survives and is NOT this one:** `server/services/market-indicators.ts:53` (`= CanonicalRegimeType`, imported by `server/utils/market-events.ts:17`) — a later grep for `MarketRegime` returning those is not a missed sweep.
**LEFT INTENTIONALLY:** (1) the six original `market_regime` values (`EXTREME_NOISE`, `BULL_STABLE`, `BULL_VOLATILE`, `BEAR_STABLE`, `BEAR_VOLATILE`, `LOW_VOL_CHOP`) — Postgres cannot drop an enum value, they may label stored history, and the declaration must equal the storable set. (2) The dormant January adaptive/DSE/cost/cascade limbs and three zero-caller telemetry exports — NOT deleted here because KD-119 holds them. Coltrane's reviewed end state is DELETE after hold/placement for rows 1, 3–8 and 10–12 plus adjacent DSE/cascade residue; REPAIR restart replay duty then DELETE row 2's old body; REPAIR typed cost capture then DELETE row 9's old limb. (3) `HIGH_VOL_IMPULSE` as a GHOST label in the normalization tables — that is its correct remaining role.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/telemetry-repository.toDBRegime.20261122-B-DB-REGIME-ENUM-ALIGN.ts.removed` (the removed repository block, verbatim). The `HIGH_VOL_IMPULSE` array element needs no copy: `git show <parent>:shared/schema.ts`.
**COMMIT:** `329cd825b` (Step 3 removal); reviewed corrections and the deployed enum/schema contract are carried by `e3a96a812` and `8b371ce01`.

## 2026-11-22 — `server/config/crypto-universe-filter.json` — B-UNIVERSE-REFRESH-ACTS (#1018) Step 3 P1 (rule 18; fold-in, §9.4 disposition 1), CC-A
| removed | where (pre-removal, at the parent of this batch's P1 commit) | what it was |
|---|---|---|
| `server/config/crypto-universe-filter.json` | the whole file | B74's documentation-plus-default for the crypto universe: a `minVolume24hUsd: 10000` floor, notes, `_expectedUniverseSize`, `_shardingThreshold: 300` |
| the `CryptoFilterConfig` interface and the file read in `loadCryptoSpotUniverse` | `server/services/passive-archive/universe-loader.ts` | read the JSON's floor as the fallback beneath the `module_constants` override |

**WHY:** rule 15 corollary and `CLAUDE.md` §11 — no hard-coded fallback for a DB-governed setting. The floor is `module_constants` `passive_archive.b74_crypto_min_volume_24h_usd`; the loader now reads it with `getCachedNumberRequired` after `prefetchModule('passive_archive')` and throws when the row is absent. With that read gone, nothing reads the file, and an editable config field that nobody reads looks tunable and is not (the same reasoning that deleted its `allowedQuotes` key on 2026-09-12, row 8f). Its `_shardingThreshold: 300` becomes the seeded `passive_archive.b74_crypto_ws_shard_size` (P9).
**BLAST RADIUS (§9.5(a-ii)):** one reader, `loadCryptoSpotUniverse` (rewritten in the same commit); `git grep crypto-universe-filter` outside the governance corpus returns only comments citing it historically (`kraken-mirror-balance.ts:37`, `shared/admitted-quotes.ts:43`, `b-price-side-obj8-admitted-quotes.test.ts:37` — a frozen fixture, not a read — and the loader's own header), plus `scripts/analysis/book-volume-probe.mjs:59`, whose comment now names the `module_constants` row. **State written:** none — the file was read-only input. Every test that calls the loader passes the floor explicitly (`minVolumeFloorUsd`); `b74-universe-loader`, `b-universe-refresh-acts-loader`, `b-feed-health-grade-arm` 34/34; tsc 314 = baseline 314.
**LEFT INTENTIONALLY:** `server/config/equity-perp-universe.json` and `loadStaticUniverse` (the perp universe still reads its JSON; not this batch's subject). The historical comments named above.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/crypto-universe-filter.20261122-B-UNIVERSE-REFRESH-ACTS.json.removed`.
**COMMIT:** the B-UNIVERSE-REFRESH-ACTS Step-3 P1 commit that adds this entry (sha in `BATCH_CATALOG.md` at close).

## 2026-11-22 — `server/scripts/b74-refresh-universe.ts` + its crontab line + `/tmp/b74-crypto-universe-cache.json` — B-UNIVERSE-REFRESH-ACTS (#1018) Step 3 P10 (rule 18; the batch's own subject), CC-A
| removed | where (pre-removal) | what it was |
|---|---|---|
| `server/scripts/b74-refresh-universe.ts` | the whole file | B74's daily crypto universe refresh: a separate OS process that recomputed the list, diffed it against a `/tmp` cache and logged the churn. Its own docstring: *"Does NOT modify the running archiver subscriptions"* — it reached nothing in the app. |
| the staging root crontab line `0 3 * * * su - deploy -c "cd /home/deploy/dawntrader && /usr/bin/npx tsx server/scripts/b74-refresh-universe.ts" >> /var/log/dawntrader/b74-refresh.log 2>&1` | staging host, root crontab (pre-audit A.9) | planned for the deploy (Step 6), after the in-app refresh's first run is confirmed; actually removed at Step 7, 2026-12-02 12:08:52Z, after it had failed nightly 7 times |
| `/tmp/b74-crypto-universe-cache.json` | staging host | the script's own diff baseline; moved off `/tmp` into `/root/evidence/1018/` with the crontab line removal, 2026-12-02 |

**WHY:** the batch replaces it. The in-app crypto universe refresh (`server/services/crypto-universe-refresh.ts`, scheduled through the shared cron lane as job `crypto_universe_refresh_cron` in `server/services/crypto-universe-refresh-cron.ts`; `crypto-universe-refresh` is its alert actor, not the job) computes the same list and APPLIES it to the running recorder behind its gate, recording every run in `crypto_universe_refresh_runs`. Leaving the script would keep a second, inert computation of the same list writing a second log that reads as the refresh (rule 18: a dead path that looks live).
**BLAST RADIUS (§9.5(a-ii)):** `census --symbol loadCryptoSpotUniverse` (pre-audit §2.1): the script is a caller that no entry point reaches; it is not in `package.json`. `git grep b74-refresh-universe` outside the governance corpus: the file itself, the comment at `b-disk-file-tiering.test.ts:113` (updated in this commit), and frozen Codex Audit artifacts (`CITATION_CHECK.json:441/461`, `FINAL_PROVENANCE.json:79`), left as records. **State written:** the `/tmp` cache (read only by the script — one non-md mention tree-wide) and `/var/log/dawntrader/b74-refresh.log` via the crontab redirect (no code reader; humans and the pre-audit's 206-run analysis). The log is LEFT on the host as the historical record.
**LEFT INTENTIONALLY:** `/var/log/dawntrader/b74-refresh.log` (history, no writer after the crontab line goes); the frozen Codex Audit citations.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/b74-refresh-universe.20261122-B-UNIVERSE-REFRESH-ACTS.ts.removed`.
**COMMIT:** the B-UNIVERSE-REFRESH-ACTS Step-3 P7-P10 commit that adds this entry (sha in `BATCH_CATALOG.md` at close). Host removals: planned for the Step-6 deploy but done at Step 7, 2026-12-02 12:08:52Z (OLD). Until then the line fired 7 times and failed with `ERR_MODULE_NOT_FOUND` at module load, so no refresh ran. Crontab before/after/readback and the cache file are kept in `/root/evidence/1018/` on staging. Record: `B_UNIVERSE_REFRESH_ACTS_CHANGE_LIST.md`, "Step 7 host leg".

## 2026-11-22 — `stopCryptoSpotArchiver` — B-UNIVERSE-REFRESH-ACTS (#1018) Step 3 P3 (rule 18; pre-audit J8, carried by Langston's Step-2 PROCEED on r3 with no objection to it), CC-A
| removed | where (pre-removal, at `a232b7132^`) | what it was |
|---|---|---|
| `export function stopCryptoSpotArchiver(): void` | `server/services/passive-archive/crypto-spot-archiver.ts:371-379` | stopped every shard's connection, emptied `state.shards` and cleared `symbolShard`; it left `lastTickerUpdateAt` and `firstTickerUpdateAtMs` behind (pre-audit §2.7) |

**WHY:** zero callers. The refresh's drop path needs to stop ONE emptied connection and resolve its watchdog row, which is `stopAndResolve` on that connection; a whole-recorder stop with a half-cleared state is a dead path that would mislead the next reader into using it.
**BLAST RADIUS (§9.5(a-ii)):** `git grep stopCryptoSpotArchiver` before the deletion returned only the definition; the importer list of the archiver (pre-audit A.3) is complete and none imports it, and there is no namespace import. tsc stayed at baseline. **State written:** `state.enabled`, `state.shards`, `symbolShard` — all still written by their live writers (boot, `applyCryptoUniverseChange`).
**LEFT INTENTIONALLY:** nothing.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/stopCryptoSpotArchiver.20261122-B-UNIVERSE-REFRESH-ACTS.ts.removed`.
**COMMIT:** deleted in `a232b7132` (Step 3 P3+P4+P5); this entry rides the P7-P10 commit, as that commit's message said it would.

## 2026-11-24 — 33 obsolete checked-in database-login surfaces plus one sole-use processor — B-DB-HELPER-RETIRE Step 3 (rule 18), INFRA Codex
| removed | exact identity | why / blast radius |
|---|---|---|
| 33 one-off database helpers, replays, studies, diagnostics and completed writers | `scripts/db-helper-retire/disposition-ledger.json` checked-in rows whose disposition is `RETIRE` (rows 22–31, 33–49, 53–54, 87–88, 90 and 92; 33 exact source paths) | Every path was owner-released or had no surviving production/scheduled entry point. Row 92 is the legacy Phase-31H audit found by the Step-3 default-deny fence and independently approved at the correction ref. The only two manual entry points were handled atomically: stale `b-phase-a2:backfill` was removed; owner-held `b-xstock-feed-sanity:recut` and its source/tests stay. Deleting former writer source does not delete the durable rows it wrote. |
| `scripts/analysis/b_price_side_p7h_limiter_class_census.py` | sole processor named by retired row 90, `b_price_side_p7h_limiter_class_census.sh` | The bounded September result is durable; no independent caller or later registered read exists, so retaining the processor would strand dead executable code. |
| `tsconfig.w20c-census.json` | sole-input config for retired `scripts/b5-w20c-provenance-replay.ts` | No other TypeScript input or command uses this config. |

**WHAT STAYS:** 36 governed direct surfaces, 20 isolated test-local surfaces, the two reads rerouted through `/usr/local/bin/dt-sql`, and `scripts/xstock-hollow-recut.ts` under its explicit owner hold. Current application pools, migrations, scheduled writers, the B69 command and the prewarm lifecycle hook are unchanged.
**REFERENCES REPAIRED:** the phase-A2 package command and W20c config are removed; hot-horizon tests now use surviving readers/synthetic controls; the regime-threshold comments cite immutable archive evidence. The fail-closed validator requires the reviewed 92-row disposition equality and refuses a missing, duplicate, unknown or newly unclassified connection surface.
**RESTORE PATH:** exact pre-removal Git bytes at reviewed correction ref `231a8c1948e1774817e93adde8204783f36a5139`, or the byte-identical quick-browse files below. Restoring or executing any former writer requires a new reviewed action.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/b-db-helper-retire/2026-11-24/`; each filename is its former repository path with `/` encoded as `__` and `.removed` appended. The 53 separate live staging helpers are preserved under `1-system-manual/_archive/deleted-code/live-staging/2026-11-24-b-db-helper-retire/` with their machine-readable manifest.
**LIVE RETIREMENT (Step 6):** the installed remover verified the reviewed bytes and metadata, journalled every transition, then removed all 53 paths as actor `codex-infra` at `2026-11-24T15:03:49.569859+00:00`. `remove-journal.json` is complete with 53 `removed` entries (SHA-256 `8689a639baa161ac7b647f199075ba276dc54e9beef564b2c70c25a397f724f6`); `last-remove.json` records the same ordered 53-path population (SHA-256 `881edd1b5438d34a712698d998a138cefbe8f48991f813d6392b7337df165a8b`). The installed immutable manifest exactly matches the graded Git blob at SHA-256 `1f4d690832a0953db0603cc3e4831618de45899ee0c4cc516c44bbdd680014ec`.
**ABSENCE AND BOUNDARY:** the archived bodies were the population-sized positive control (53/53 direct-login markers). The surviving top-level suffix population was 36 files, all readable, with zero direct-login markers; all 541 top-level entries were also scanned for extensionless/shebang escape paths with zero candidates. The application remained at `e3a96a8126f0280a9568bb1823b9210783f0afe0`, PID 2822823, restart count 715 and online; no application deploy or restart occurred. Restore is reconstructible from the exact archived bytes plus path/owner/group/mode/mtime manifest; restoration is not automatic.
**COMMIT:** checked-in retirement `35c2c350c`; reviewed live implementation `5e223c8a1e19db10cdea3c55479b4ff4656a45bf`; Step-8 confirmation record `1421ea45b5badb040499c47f62997fe9d38d2414`.

## 2026-11-26 — Test User Seeder — B-CREDENTIALS-PRIVATE-REPO OBJ-2 / P6 Step 3, INFRA Codex

| Removed | Why and verified reach | Archive and commit |
|---|---|---|
| `server/startup/test-user-seeder.ts` and its startup import and call | Non-production startup could overwrite an existing test account's password or create a test account using a built-in fallback. The only importer was `server/index.ts`. The standalone backend validator and Config Snapshot browser test had an indirect dependency on the configured account. Both now require explicit credentials for an existing account. This source removal performs no account or database change. | `1-system-manual/_archive/deleted-code/test-user-seeder.ts.removed`, with the historical fallback redacted. Exact source is in the parent of the retirement commit. The commit adding this row is the retirement record. |
| `test-results/phase-41F-L-e2e-validate-f-0250f--end-to-end-flow-validation-chromium/trace.zip` | Generated Playwright trace containing the retired test password. The fixture reproduced the same artifact with a synthetic password and verified the corrected output. Neither Playwright spec consumes the generated trace. | Pre-removal Git history preserves the blob. No second copy was added. |

## 2026-12-02 — the MCE's bare-symbol accessors (`getCurrentContext(symbol?)`, `getRegime(symbol?)`, `clearCache(symbol?)`), `getCachedVolumes()` with the ignored `computeGlobalBias` volumes parameter, and the hand-written key inverse — B-SYMBOL-CLASS-IDENTITY (#1024) Step 3 P7 (rule 18; pre-audit §9 row P7, and §9.4 disposition 1 for the volumes pair), CC-A
| removed | where (pre-removal, at `d3935c422`) | what it was |
|---|---|---|
| `getCurrentContext(symbol?)` | `server/services/market-context-engine.ts:1674-1694` | read the context cache by a BARE ticker, or the newest context across all symbols when called with none |
| `getRegime(symbol?)` | `server/services/market-context-engine.ts:1699-1701` | `getCurrentContext(symbol)?.regime` |
| `clearCache(symbol?)` | `server/services/market-context-engine.ts:1732-1738` | deleted one cache key by a BARE ticker, or cleared the whole cache |
| `getCachedVolumes()` | `server/services/market-context-engine.ts:1658-1667` | built a key→volume map from unexpired contexts for `market-indicators.ts:488` to pass to `computeGlobalBias` |
| the `_volumes: Map<string, number>` parameter of `computeGlobalBias` | `server/services/market-context-engine.ts:1613` | ignored since B63 Item 16 — the directional-bias store holds each pair's volume itself (`updatePair(..., volume, ...)`) |
| the hand inverse in `collectClassRegimeEntries` | `server/services/market-context-engine.ts:1849-1857` | class filter by `key.endsWith(':'+class)` and the symbol by `key.slice(0, -suffix.length)` |

**WHY:** the cache is now keyed by the one instrument key, `assetSymbolKey(assetClass, symbol)`. A bare-ticker read or delete could never match a class-keyed entry — and had not matched one since B79.0n made the key `${symbol}:${assetClass}` — so the three accessors were dead and, worse, looked usable. `getCachedVolumes` fed only a parameter the callee ignored, and its keys stopped being symbols at B79.0n. The hand inverse is replaced by the key module's own inverse, `parseAssetSymbolKey`, so the key's shape is written and read in one place.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -nF` at `d3935c422` over `client server shared scripts`: `getCurrentContext` and `getRegime(` — the definitions and `getRegime`'s own call only; `getCachedVolumes` — the definition and `market-indicators.ts:488` (rewritten in the same commit to call `computeGlobalBias()`); `clearCache(` — 21 hits, all on other objects (ethical reasoner, pricing adapter, market data, …) and none on the MCE; `computeGlobalBias(` — one live call (`market-indicators.ts:489`, rewritten) plus comments and a Python print string. tsc stayed at baseline 314. **State written:** none — the removed code read the cache and deleted from it; every cache writer (`computeContext`, `_seedCacheForTests`) remains and now writes through `assetSymbolKey`.
**DECLARED BEHAVIOUR CHANGE:** the Global DBS log line no longer says "(volume-weighted)"; the weighting itself is unchanged (it happens inside the store, as since B63).
**LEFT INTENTIONALLY:** `_clearCacheForTests()` (the test-only whole-cache clear) — not a bare-symbol accessor.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/market-context-engine.bare-accessors.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the P7 commit that makes the deletions.

## 2026-12-02 — `RegimePhaseStore.peek(symbol)` — B-SYMBOL-CLASS-IDENTITY (#1024) Step 3 P8 (rule 18; pre-audit §9 row P8), CC-A
| removed | where (pre-removal, at `2811e64ef`) | what it was |
|---|---|---|
| `peek(symbol)` | `server/core/metrics/regime-phase.ts:360-363` | returned the store entry for a BARE ticker; labelled "Test/diagnostic only" |

**WHY:** the regime-phase store is now keyed by the one instrument key, `assetSymbolKey(assetClass, symbol)`, so a bare-ticker read can never match an entry. It had no callers, and leaving it would leave a usable-looking accessor that silently returns `undefined`. Its live sibling `peekAgeMs` stays and now takes `(assetClass, symbol, now)`.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -nE "\.peek\("` at `origin/migration/aws-supabase` over `client server shared scripts` (and over `server/tests`): every hit is `outcomeFeedbackStore.peek` (`signal-orchestrator.ts:1880`, `vts-runner.ts:2914`, `b-outcome-feedback-wire.test.ts:82,87`) — the positive control that the instrument finds a `.peek(` call — and none is on the regime-phase store. The same grep over the working tree after the change: none. tsc stayed at baseline 314. **State written:** none — `peek` only read the map.
**LEFT INTENTIONALLY:** `size()`, `clear()` and the new `_hydrateForTests()` — whole-store diagnostics and a test seam, not bare-symbol accessors.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/regime-phase.peek.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the P8 commit that makes the deletion.

## 2026-12-02 — the bare-ticker volume, pool and IMF-cache accessors — B-SYMBOL-CLASS-IDENTITY (#1024) Step 3 P9 (rule 18; pre-audit §9 row P9), CC-A
| removed | where (pre-removal, at `c5140ed6a`) | what it was |
|---|---|---|
| `MarketVolumeCache.getVolumes(symbols)` | `server/services/market-volume-cache.ts:139-211` | batch Kraken ticker fetch; wrote cache entries under a BARE ticker |
| `MarketVolumeCache.getStats()` | `server/services/market-volume-cache.ts:221-237` | cache size and age diagnostics |
| `ActiveFilterPool.hasSymbol(symbol, mode)` | `server/services/active-filter-pool.ts:741-779` | bare-symbol membership check across the FX5 and pattern pools |
| `UnifiedFilterGateway.hasSymbol` and `.getSymbolVolumeInfo` | `server/services/unified-filter-gateway.ts:222-234` | pass-through wrappers over the two bare-symbol pool reads |
| `ohlcCache`, `CACHE_TTL_MS`, `cacheOHLCData`, `getCachedOHLCData`, `clearOHLCCache` | `server/core/metrics/imf-metrics.ts:39-58` (+ header line `:7`) | in-memory OHLC cache keyed by a bare ticker |
| `calculateIMFMetrics` | `server/core/metrics/imf-metrics.ts:149-189` | the cache's only reader |
| its one writer | `server/services/vts-runner.ts:1471-1473` | dynamic import + `cacheOHLCData(symbol, ohlcData)` |
| its keep-alive | `server/asset_classes/xstock_spot/imf-evaluator.ts:201-202` (+ the `:28` import) | `void calculateIMFMetrics;` |

**WHY:** P9 makes the two trade-time volume sources answer per instrument — `getSymbolVolumeInfo` / `getFX5DataForSymbol` take the class and match only an entry stamped with it, and `marketVolumeCache.getVolume` takes the class, keys its maps by `assetSymbolKey(class, symbol)` and refuses a class Kraken spot does not publish before any fetch. Each item above was a bare-ticker read or write with no live caller; giving it a class would have kept dead code alive, and leaving it would leave a usable-looking accessor that bypasses the key.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -nE` at `origin/migration/aws-supabase` (`a32ef4246`) over `client server shared scripts`: `\.getVolumes\(` — none; `marketVolumeCache\.getStats\(` — none (positive control: the same instrument returns many `getStats(` calls on other objects — `vtsService`, `rtbMetricsService`, the OHLC cache — so it can see the shape); `\.hasSymbol\(` — one hit, `unified-filter-gateway.ts:226`, the wrapper deleted here; the gateway wrappers — no caller; `getSymbolVolumeInfo` — `routes.ts:12011` and `active-execution-engine.ts:7279` (both now pass the class) plus the deleted wrapper; `cacheOHLCData|getCachedOHLCData|clearOHLCCache|calculateIMFMetrics` — only `imf-metrics.ts` itself, `vts-runner.ts:1472-1473`, `imf-evaluator.ts:28,201,202` and the mock in `b79-0m-b2-pattern-filter.test.ts:50` (removed). The same greps over the working tree after the change: no remaining caller of any removed item. tsc stayed at baseline 314. **State written:** `getVolumes` wrote volume-cache entries via `setVolume` under a bare ticker, but had no caller, so nothing was written through it; the IMF `ohlcCache` was written by `vts-runner` and read only by the dead `calculateIMFMetrics` — write-only state, removed with its writer; `hasSymbol`, `getStats` and the gateway wrappers only read.
**LEFT INTENTIONALLY:** `ActiveFilterPool.addFamilyPoolSurvivors` (`:546`) — it has no caller outside its own test (`b-price-side-obj8-quote-admission-gate.test.ts:125`), and it is the quote-admission fence's test seam; it is not P9's to remove. *(Corrected at G4, 2026-12-02: this line first said the writer "already stamps the class". It does not - it keys each family pool by the bare ticker (`pool.set(symbol, ...)`, `:575`) and stores no class (Langston G4 `1577696231503827108`). Its revival is homed with the dead-writer question at `#1052 (addFamilyPoolSurvivors)`, `B-FAMILY-POOL-REACHABILITY`.)* `MarketVolumeCache.clear()` stays as the test reset.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/` — `market-volume-cache.getVolumes-getStats`, `active-filter-pool.hasSymbol`, `unified-filter-gateway.hasSymbol-getSymbolVolumeInfo` and `imf-metrics.ohlc-cache-calculateIMFMetrics`, each `.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the P9 commit that makes the deletions.

## 2026-12-02 — the cost cache's bare-key surface: `getCostMetricsCache()` + `CachedCostMetrics` (cost-model) and `getAllCachedSymbols()` (cost-cache) — B-SYMBOL-CLASS-IDENTITY (#1024) Step 3 P10 (rule 18; pre-audit §9 row P10), CC-A
**WHAT:** `server/core/math/cost-model.ts` — `getCostMetricsCache()`, which read the cache stats and returned an always-empty `Map<string, CachedCostMetrics>`, and the `CachedCostMetrics` interface whose only user it was; `server/core/cache/cost-cache.ts` — `getAllCachedSymbols()`, which returned the cache's raw keys as bare tickers.
**WHY:** P10 keys the cost cache by `assetSymbolKey(class, symbol)` and makes it crypto_spot-only (a write for any other class, or an unkeyable symbol, is refused and counted). `getAllCachedSymbols()` would now hand callers composite keys while its name and type promised tickers; it is replaced by `getAllCachedEntries()`, which returns `{ assetClass, symbol }` as the writer stamped it, and its three production callers (`tec-costs.ts:44`, `routes.ts:8585`, `market-indicators.ts:270`) move to it. `getCostMetricsCache()` had no caller and returned nothing; keeping it would keep a usable-looking accessor for a keying it no longer reflects.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -nw` at `origin/migration/aws-supabase` (`b916a1289`) over `client server shared scripts`: `getCostMetricsCache` — only its definition (`cost-model.ts:271`); `CachedCostMetrics` — only `cost-model.ts:159,271,273` (positive control: the same instrument without `-w` returns the 50+ `getCachedCostMetrics` lines, so it can see the shape); `getAllCachedSymbols` — the definition (`cost-cache.ts:148`), the three callers above and `cost_cache.test.ts:141,142,149` (moved to `getAllCachedEntries`). The same greps over the working tree after the change: no remaining reference except a provenance comment at `cost-cache.ts:218`. tsc stayed at baseline 314. **State written:** none — all three only read (`getCostMetricsCache` built an empty map; `getAllCachedSymbols` pruned expired entries, which `getAllCachedEntries` still does).
**LEFT INTENTIONALLY:** `getCacheStats()` and `getCostCacheStatsWithFee()` stay — their consumers read aggregate figures, which are single-class by construction now that the cache refuses non-crypto writes (the old B81 single-lane caveat on `getCostCacheStatsWithFee` is replaced in its comment).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/` — `cost-model.CachedCostMetrics-getCostMetricsCache` and `cost-cache.getAllCachedSymbols`, each `.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the P10 commit that makes the deletions.

## 2026-12-02 — the `UNCLASSIFIABLE` open-fail stage (`rtb-metrics-service.ts`) — B-SYMBOL-CLASS-IDENTITY (#1024) Step 4 G2a r2 (rule 18; Langston G2a point 5), CC-A
**WHAT:** the `'UNCLASSIFIABLE'` member of the `OpenFailStage` union (`server/services/rtb-metrics-service.ts:51` at `20e5ae2bb`) and its entry in the open-stage counter init list (`:169`).
**WHY:** the stage counted opens whose asset class "could not be resolved" — a re-derivation from the ticker. Since B-SIZING-DEC-RESTORE 2d a signal without a valid carried stamp is refused as `STAMP_MISSING`, and B-SYMBOL-CLASS-IDENTITY removed the remaining ticker guesses, so nothing can write it. A zero-writer counter that still shows up in the open-fail breakdown reads as "measured, zero" when it means "cannot happen".
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n UNCLASSIFIABLE` at the working tree, all paths except `*.md`, before the change: the two lines above, the `STAMP_MISSING` comment that named it (`:52`, reworded), `b-sizing-inc2d-legacy-sweep.test.ts:150` (a negative assertion that the engine never writes `stage: 'UNCLASSIFIABLE'` — kept; tsc now refuses that literal too) and three frozen review diffs under `Claude Comms and Packages/`. No writer (`recordOpenFailed(…, 'UNCLASSIFIABLE', …)`), no client or route reader. Positive control: the same instrument returns 14 lines for the sibling `SIZING_INVALID` under `server/`. **State written:** none persisted — the counter lives in process memory; after the change the open-fail breakdown simply lacks the key.
**LEFT INTENTIONALLY:** the sweep-test assertion above, and the frozen review diffs.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/rtb-metrics-service.OpenFailStage-UNCLASSIFIABLE.20261202-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the G2a r2 commit that makes the deletion.
## 2026-12-02 — the 8c Phase-B deploy gate in `dt-deploy`, its Phase-A verifier `scripts/b8c-off-removal-verify-a.mjs` and its census `scripts/b8c-off-removal-stage-a-census.sql` — B-PRICE-SIDE-BY-JOB 8c OFF-removal Phase B (rule 18; pre-audit item P9), CC-C
**WHAT:** the gate block in `scripts/dt-deploy.sh` that fired whenever the target sha carried `drizzle/migrations/2026-11-25-b-price-side-8c-off-removal.sql`, with its `B8C_*` and `STAGING_DB_READER` constants; the Node verifier it called (`verifyPhaseA`: exact Phase-A sha, build and running-process identity); the database census it ran (`PENDING_ON` / `APPLIED` / `REFUSE`); and the tests that exercised them (one `b8c-off-removal.test.ts` case, the gate assertions and the duplicate-ledger case in `b8c-off-removal-postgres.test.ts`, the gate cases in `test-dt-deploy-windows.py`).
**WHY:** the gate existed to admit the one Phase-B cutover safely. That deploy ran 2026-12-02 11:44:40Z at `dffd30c0e`, migration recorded 11:44:56Z, Langston Step-8 PROCEED (Discord 1577658914516901961). The migration file stays in the repo permanently, so the gate's trigger would fire on every future deploy — and it would refuse once the census SQL is gone. A one-time cutover guard left in the only deploy path is lingering legacy with a live blast radius.
**BLAST RADIUS (§9.5(a-ii)):** `git grep` for both script names, all paths except `*.md` and the archive, after the move: 0 hits; positive control, the same instrument returns `8c-off-removal` in `test-dt-deploy-windows.py`, `b8c-off-removal.test.ts` and `b8c-off-removal-postgres.test.ts`. `verifyPhaseA`, `B8C_PHASE_A` and `STAGING_DB_READER` have no surviving reference outside the archive. Callers before the change were four: the `dt-deploy` gate, the two vitest files and the deploy harness. **State written:** none — the verifier and census only read; the gate wrote nothing but its refusal text. The forward/rollback migration and its precondition/postcondition tests are kept.
**LEFT INTENTIONALLY:** the 8c migration and rollback files, their remaining Postgres tests, and the historical mentions in the 2026-12-01 handovers and the change lists (`B_CREDENTIALS_PRIVATE_REPO_DT_DEPLOY_SOURCE_CHANGE_LIST.md`, `B_PRICE_SIDE_BY_JOB_8C_OFF_REMOVAL_CHANGE_LIST.md`, `B_UNIVERSE_REFRESH_ACTS_CHANGE_LIST.md`), which are frozen records.
**INSTALL (#1004):** `dt-deploy` does not install itself — the gate-free script is hand-installed at `/usr/local/bin/dt-deploy` with its sha256 matched to the repo blob, and the `dt-install-drift` pin updated with Infra Claude, before any deploy of a head that lacks the census SQL.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/b8c-off-removal-verify-a.mjs.20261202-B-PRICE-SIDE-BY-JOB-8C.removed` and `…/b8c-off-removal-stage-a-census.sql.20261202-B-PRICE-SIDE-BY-JOB-8C.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-02 - `server/core/metrics/imf-metrics.ts.patch` (a tracked patch-instructions text file) - B-SYMBOL-CLASS-IDENTITY (#1024) Step 4 G4 (rule 18; Langston G4 out-of-scope note (b)), CC-A
**WHAT:** a 46-line plain-text file of hand-edit instructions ("--- PATCH INSTRUCTIONS --- ... Replace lines 79-97 ... FIND THIS:") for `imf-metrics.ts`'s `calculateVolNoise`, committed beside the source in `3dd80e499` (its only commit). Never compiled, imported or read by any code.
**WHY:** legacy from the zip-and-instructions era (rule 1 retired that era). A tracked instruction file beside the live source reads as a pending change nobody owns; P9 edited `imf-metrics.ts` itself, so the file sat inside this batch's touched area and is folded in (§9.4 disposition 1) rather than slotted.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n imf-metrics.ts.patch` at `HEAD` (`8936a6acb`) over the whole tree: 1 hit, an unzip listing inside a frozen Telegram archive (`Claude Comms and Packages/Telegram Discussion Archives/CC_Sessions_Topic21_2026-03-19_to_2026-03-20.md:9563`), left as is. Positive control: `git grep -n imf-metrics.ts HEAD -- server` returns 8 lines, so the instrument sees the name shape. No build, test or Docker input names `*.patch`.
**LEFT INTENTIONALLY:** the archive transcript line above.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/imf-metrics.ts.patch.20261202-B-SYMBOL-CLASS-IDENTITY.removed`.
**COMMIT:** this entry rides the commit that deletes the file.

## 2026-12-03 - the legacy bare price-skip key arm (`legacyPriceSkipKeyPattern`, `legacyPriceSkipKey` and its two read branches, `venue-quiet-alerting.ts`) - B-SYMBOL-CLASS-IDENTITY (#1024) P12 follow-up (rule 18; pre-audit §9 row P12), CC-A
| removed | where (pre-removal, at `9964fa748`) | what it was |
|---|---|---|
| `legacyPriceSkipKeyPattern(mode)` (exported) | `server/services/venue-quiet-alerting.ts:179-181` | selector for the pre-cutover bare `price-skip-<mode>-<SYMBOL>` key, quote bounded by `QUOTE_LEN_MIN`/`QUOTE_LEN_MAX` |
| the legacy branch of `matchPriceSkipKey` + `assetClass: AssetClass \| null` | `:182-192` | returned `{ assetClass: null, symbol }` for a bare key |
| `legacyPriceSkipKey(mode, symbol)` | `:194` | builder for the bare key, read only, never minted |
| the null-class branch in the sweep's row loop | `:321-324` | matched a bare-key row to an open position by ticker alone |
| the legacy key in the duration page's held filter | `:407-409` | superseded a held bare-key row beside the classed key |

**WHY:** Langston's Step-2 PROCEED on P12 kept a one-cycle reader so rows minted before the classed key shipped would still resolve, and set its removal condition: drop it once no bare-key row is left. That held on the staging alert store on 2026-12-03 (all 728 bare `price-skip-` rows resolved, 0 open), so the arm is dead weight that keeps a ticker-only match path alive beside the instrument key this batch exists to enforce. A bare key is now unmatched: the existing `KEY_UNMATCHED` tripwire counts and logs it, and the sweep never resolves it.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n "legacyPriceSkipKey\|legacyPriceSkipKeyPattern" -- . ':!*.md'` after the change: 0 hits. Positive control, same instrument: `matchPriceSkipKey` returns 2 hits in `venue-quiet-alerting.ts` and 8 in `b-venue-quiet-alerting.test.ts`. Callers before the change: the module itself, its unit test (import + three tests, rewritten) and the hand-key fence's `ALLOWED_FAMILY` (two allowed lines, now none). tsc baseline 314 = 314. **State written:** none; the selectors only read keys and the sweep's resolve calls are unchanged for classed rows.
**LEFT INTENTIONALLY:** `bySymbol` (still feeds the standing-member lookup), `escapeRegExpLiteral` (still used by `instrument-alert-keys.ts`) and `QUOTE_LEN_MIN`/`QUOTE_LEN_MAX` (still used in `shared/asset-classes.ts` and `server/utils/symbol-normalize.ts`). The mentions in the pre-audit, the KD-159 design ask and the change lists are frozen records; `SPRINT_TO_LIVE_PLAN.md` row 19 is updated at Step 11.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/venue-quiet-alerting.legacyPriceSkipKey.20261203-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-11-15 — `budget._previous_month` and `budget._drain_previous_month` (token-watch) — B-TOKEN-WATCH-FOLLOWUP-MEMORY P9 (OBJ-7), Infra Claude (logged 2026-12-04 at Step 10)

**WHAT:** two functions in `token-watch/budget.py`: `_previous_month(now)` (the last day of the month before `now`) and `_drain_previous_month(now)` (fold whatever was left in LAST month's spend journal, from its cursor).
**WHY:** it drained only the one month before `now`, so a journal two or more months closed was never folded, and so could never be tiered off the box without leaving spend rows unread (OBJ-7: ~260-290 MB per closed month never left the box). Replaced in the same commit by `_drain_closed_months(now)`, which folds EVERY closed month from its own cursor through `_drain_month(key)` (the old body, keyed by month), driven by the shared finder `store.closed_journal_months` — the same name the tiering step `tier.tier_closed_journals` uses, so the drain and the tier cannot disagree about which months are closed. The billing rule is unchanged: closed-month spend is archived and logged, never charged to the current month.
**BLAST RADIUS (§9.5(a-ii)):** callers at the parent `52994d33d^`, repo-wide excluding `.md`: `_previous_month` — one (`_drain_previous_month`); `_drain_previous_month` — one (`budget.py:287`, the per-call drain). Both replaced in place. State written: the journal cursor in `state/journal_cursors` — still written, by `_drain_month`, with the same key form, so every reader survives. After: `git grep "_drain_previous_month\|_previous_month" -- token-watch` returns only the replacement's docstring (`budget.py:197`) and the test asserting the old name is gone (`tests/test_p9_journals.py:270`, R3). Positive control, same instrument: `_drain_closed_months` returns its definition and its caller.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/token-watch.budget._drain_previous_month.20261115-B-TOKEN-WATCH-FOLLOWUP-MEMORY.py.removed` (the two functions as they stood at `52994d33d^`).
**COMMIT:** the deletion `52994d33d` (P9); this entry rides the Step 10 governance commit.

## 2026-12-04 - the archiver's OHLC intake latch (`ohlcIntakeFailStopped`, `equity-spot-archiver.ts`) - B-XSTOCK-INTAKE-SELF-RECOVERY (KD-183) Step 3 P1 (rule 18; pre-audit §10 C-9), CC-C
| removed | where (pre-removal, at `5def4acd1`) | what it was |
|---|---|---|
| the `ohlcIntakeFailStopped: boolean` state field and its `false` initialiser | `server/services/passive-archive/equity-spot-archiver.ts:45`, `:80` | a one-way latch: once true, every later OHLC frame was skipped until the process restarted |
| the set site in `parseOhlcBar` | `:149-157` | set the latch when `bufferOhlcBar` refused a frame at the retry bound |
| the `if (state.ohlcIntakeFailStopped) break;` guard in the OHLC frame loop | `:449` | dropped the rest of the frame batch, uncounted |
| the boot-only reset in `startEquitySpotArchiver` | `:665` | the latch's only clearing site; reconnect never cleared it |
| `'ohlcIntakeFailStopped'` in the `_setStateForTest` patch type | `:679` | test seam |

**WHY:** KD-183 (Kyle): the xStock bar intake must recover from a fail-stop without a restart. The latch was the restart dependency: introduced at `4be3426e9` (2026-10-15, B-XSTOCK-BAR-AVAILABILITY Step 9) to make an archive-capacity fault visible to the Step-9 continuity gate while keeping the ticker lane alive, it had one clearing site and that site ran only at boot. The writer now owns the decision per frame (`bufferOhlcBar` returns `accepted` / `bound` / `shutdown`), counts every refusal, opens one episode with one page, and resolves the page itself after the settle window. The archiver only reports through the writer's note functions (C-9: no new throw arm). The continuity gate still sees the gap: pre-audit P7.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n "ohlcIntakeFailStopped" -- server shared scripts client` after the change: 0 hits (exit 1). Positive control, same instrument: `noteXstockFrameDelivered` returns 2 lines in `equity-spot-archiver.ts` and 1 in `ohlc-batch-writer.ts`. **State written:** the latch field only, read only by the frame loop removed with it; no surviving reader. Callers: the module and the test seam; the tests that set it (`b-ohlc-frame-guard`, `b-price-staleness-bound`, `b-venue-quiet-alerting-r4-frames`) were rewritten in the same commit.
**LEFT INTENTIONALLY:** the ticker lane and its counters (unchanged; it never depended on the latch). Mentions in the B-XSTOCK-BAR-AVAILABILITY reports and in this batch's pre-audit are frozen records.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/equity-spot-archiver.ohlcIntakeFailStopped.20261204-B-XSTOCK-INTAKE-SELF-RECOVERY.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-04 - the dead event-bus set (SlotOpened, RTBThresholdMet, FailsafeTrigger, the 200 ms queue processor) and `TCLWatchdog.checkSignalThreshold` - B-RTB-PROMOTION-RETRY-STORM (#1136) A-11 (rule 18; pre-audit Q-D), CC-B
| removed | where (pre-removal, at `d3ca85b00`) | what it was |
|---|---|---|
| `SlotOpenedEvent`, `RTBThresholdMetEvent`, `FailsafeTriggerEvent`, `QueuedEvent` | `server/lib/event-bus.ts:71-98` | event payload types for the A3.R7 events |
| `eventQueue`, `isProcessing`, `queueInterval`, `startQueueProcessor()`, `queueEvent()` | `:101-134` | a 200 ms `setInterval` started in the constructor that drained a queue only `emitSlotOpened` ever filled |
| `emitSlotOpened`, `emitRTBThresholdMet`, `emitFailsafeTrigger` | `:197-213` | log + `tcl_event_trace` line + emit |
| `onSlotOpened`, `onRTBThresholdMet`, `onFailsafeTrigger`, `offSlotOpened`, `getQueueStatus` | `:227-237`, `:251-260` | subscribe/unsubscribe/status helpers |
| the `emitFailsafeTrigger({...})` call | `server/core/rtb/tcl_watchdog.ts:115-119` | the failsafe's bus emit; the log line at `:113` and `activateTCL(mode, '5min', 0)` stay |
| `checkSignalThreshold(mode, currentPoolSize)` (`@deprecated`) | `tcl_watchdog.ts:221-252` | the pre-A3.R8.5 threshold check, superseded by `checkSignalThresholdLive` |
| the `eventBus.onSlotOpened(...)` subscriber | `server/startup/trading-bootstrap.ts:46-48` | log-only listener |

**WHY:** the pre-audit's A-11 census found every symbol dead or log-only: `emitSlotOpened` and `emitRTBThresholdMet` had no caller; `emitFailsafeTrigger` had one (the watchdog) and no subscriber; `onSlotOpened` had one subscriber that only logged an event nothing emitted; `checkSignalThreshold` had no caller since `checkSignalThresholdLive` replaced it. The queue processor was a 200 ms timer running for the life of the process to serve the never-emitted SlotOpened. Langston's r2 PROCEED folded A-11 into this batch (pre-audit Q-D).
**BLAST RADIUS (§9.5(a-ii)):** callers at `d3ca85b00`, `git grep -nw` repo-wide excluding `.md` and the archive: only the definition sites, plus `tcl_watchdog.ts:115` (`emitFailsafeTrigger`) and `trading-bootstrap.ts:46` (`onSlotOpened`), both removed here. After the change the same search over the 14 removed names returns 0 hits; positive control, same instrument: `checkSignalThresholdLive` returns its two live callers (`ready_to_buy_service.ts:1389`, `:2833`). **State written:** console lines, `tcl_event_trace_<date>.log` rows of type `SlotOpened`/`RTBThresholdMet`/`FailsafeTrigger`, and the emits. No code reads those trace rows or log lines (repo-wide grep for the three type strings outside the removed code: none); the failsafe firing stays recorded by the `:113` log and by the `TCL_ACTIVATED` trace row with `reason=5min`. tsc baseline 314 = 314.
**LEFT INTENTIONALLY:** the `RTBThresholdMet` text in `checkSignalThresholdLive`'s log lines (a log label, not the event); `SYSTEM_IMPACT_MAP.md:3763` (a frozen B79.0n blast-radius record that mentions the queue processor); the batch's own scope, pre-audit and change-list mentions.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/event-bus.SlotOpened-RTBThresholdMet-FailsafeTrigger-queue.20261204-B-RTB-PROMOTION-RETRY-STORM.ts.removed`, `1-system-manual/_archive/deleted-code/tcl_watchdog.checkSignalThreshold-FailsafeTrigger.20261204-B-RTB-PROMOTION-RETRY-STORM.ts.removed` (the latter also holds the bootstrap subscriber).
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-04 - `rtb_signals.missed_refreshes` (column) - B-RTB-PROMOTION-RETRY-STORM (#1136) A-9 / P4 (rule 18), CC-B
**WHAT:** the `missed_refreshes integer DEFAULT 0` column on `rtb_signals` and its Drizzle field `missedRefreshes` (`shared/schema.ts:2300` at `d3ca85b00`).
**WHY:** its only writer was the per-signal refresh counter of directive 8.8.4-A3.R2, which A3.R8 retired by design (any failed reconfirmation expires the row, so no missed-refresh counter is kept). The column has had no writer since, and B-ENTRY-GATE's scope (§2, OBJ-7) declined to reuse it. The pre-audit (A-9) records that its removal had been promised and never placed; this batch drops it in the same migration that adds `promotion_attempts`.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -nE "missedRefreshes|missed_refreshes"` excluding the archive, after the change: no code reader or writer. Remaining hits are frozen records (scopes, pre-audits, a Discord findings list, the 2025 chat archive), the generated `docs/database-map/*` files (staging regenerates them weekly from the live database, so they clear after the migration runs), and historical migrations. Positive control, same instrument: the pre-change ref returns the `shared/schema.ts:2300` field. **State written:** the column itself; its value was the default 0 on every row, so dropping it loses nothing.
**LEFT INTENTIONALLY:** `drizzle/migrations/2026-04-22-initial-schema.sql:5916`, `migrations/0001_familiar_pete_wisdom.sql:28` and `migrations/meta/0001_snapshot.json` (applied history; editing them would rewrite what was run), and the generated database map.
**ARCHIVE:** the batch's rollback migration re-adds the column (`ADD COLUMN missed_refreshes integer DEFAULT 0`); git history holds the field.
**COMMIT:** this entry rides the commit that carries the migration.

## 2026-12-04 - the telemetry store's dead readers and file writers (`telemetry-aggregator.ts` thirteen members, `telemetry-repository.ts` four readers, the `successRate` field) - B-SYMBOL-CLASS-IDENTITY (#1024) follow-up 2 (rule 18; addendum §2c/§2d, A10, A11), CC-A
| removed | where (pre-removal, at `5def4acd1`) | what it was |
|---|---|---|
| `computeRegimeEntropy()` + private `persistEntropyAudit` | `server/services/telemetry-aggregator.ts:332`, `:395` | entropy audit over the store; wrote `regime_entropy_monitor.json` (mkdir + writeFile) |
| `writeTelemetrySnapshot()` | `:635` | wrote `logs/telemetry_snapshot_<timestamp>.json` |
| class method `rehydrateTelemetryState()` | `:788` | read `loadRecentTelemetry` (`:799`) and put each row back with a bare-ticker `this.pairTelemetry.set(record.symbol, …)`, reading `successRate` (`:813`) |
| `getPairsBySource` / `getSourceMetrics` | `:1094` / `:1120` | per-source views; no caller |
| `getTimeframeEfficiencyReport` | `:1169` | test callers only (`telemetry-aggregator.test.ts:173,194`) |
| `getAllPairStats` | `:1278` | test callers only (`telemetry-aggregator.test.ts:28,40,209`, `adaptive-scan-manager.test.ts:140`) |
| private `inferSignalType` / `inferStrategy` | `:1400` / `:1418` | zero callers; `getRankedPairs` uses the stored values, "no inference fallback" (`:1000`) |
| `clear()` | `:1441` | A11; its one test (`:207`) now uses `_clearPairTelemetryForTests` |
| private field `minSamples` | `:131` | never read |
| config key `SCANNER_PARAMS.TELEMETRY.MIN_SAMPLES` (3) | `server/config/system-guards.ts:177` | its only consumer was the `minSamples` field above; Step-4 r1 (Langston `1578318643786285078` item b). The other `MIN_SAMPLES` hits are unrelated locals (`telemetry-aggregator.ts` drift check `= 10`, `calibration_report_service.ts` private `= 10`) |
| the `successRate` field and the `success` write input (A10) | `:83`, `:102`, `:253-255`, `:297`, `:813`, `:1186`, `:1195` | a running success average that no live reader used |
| `verifyTelemetryChecksum` | `server/services/telemetry-repository.ts:92` | checksum re-check for a read row |
| `loadRecentTelemetry` | `:132` | the class rehydrate's source |
| `loadTelemetryBySymbol` | `:161` | ticker-only read; no caller |
| `getTelemetryStatsByRegime` | `:299` | no caller |

**WHY:** follow-up 2 re-keys the pair telemetry store to the instrument key (`class|ticker`). Every member above either read or wrote that store by bare ticker, or had no caller left, so keeping them meant re-keying code nothing runs. The class rehydrate was the dangerous one: on boot it would have put rows back under a bare ticker, beside the classed keys, merging a coin and an xStock that share a ticker. Under rule 18 each is deleted at the find rather than re-keyed (addendum §2c, §2d; A10 for `successRate`, A11 for `clear()`). The two file writers wrote local JSON files that no reader opened.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n <name> -- server shared client scripts` after the change, for each of the 13 removed names: 0 code hits (remaining hits are comments in the two modules, the builder and the tests, and the repository header listing what was removed). Positive control, same instrument: `getCompositeScore\|getPatternTypeForEntry` returns 3 lines in `telemetry-aggregator.ts`, 1 in `kd121-telemetry-replay.test.ts` and 6 in `telemetry-aggregator.test.ts`. A wider sweep (`git grep` over the repo excluding `*.md` and `1-system-manual/_archive`) also hits frozen `attached_assets/Pasted--Directive-*.txt` and three `audit/reports/*.json` files; none is code. Callers forced to change: the import in `telemetry_persistence_sql.test.ts:17` and the `loadRecentTelemetry` mock in `b-db-regime-enum-align-writer.test.ts:22`; the stale `success:` and `successRate:` test inputs are removed too (tests sit outside the tsc include, so nothing else would have flagged them); Step-4 r1 added the three M53 `PairTelemetry` literals in `directive-11.0E.2.test.ts` that the first pass missed (now `assetClass` added, `successRate` dropped). tsc baseline 314 = 314. **State written:** the two JSON files above stop being written; the boot rehydrate no longer writes the in-memory store. The persisted `telemetry_history` rows are still written by `saveTelemetryBatch`, so the table is now write-only. The cost-telemetry path in `cost-telemetry.ts` is untouched.
**LEFT INTENTIONALLY:** the module-level `rehydrateTelemetryState(instance)` (`telemetry-aggregator.ts`, called at instance creation; it no longer reads the database); the writer `saveTelemetryBatch` / `saveTelemetryRecord` / `computeTelemetryChecksum` / `shouldPersist` / `getTrueMode`, kept until Kyle decides the writer's future on #1024 (writer removal against B79.0n.TELEMETRY.b); `flushStaleTelemetry`'s clear and `_clearPairTelemetryForTests`; the `success_rate` column in `telemetry_history` (`shared/schema.ts:1113`), now always null for new rows — dropping it belongs to that same decision; the frozen `attached_assets` and `audit/reports` files; comments naming the removed members.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/telemetry-aggregator.followup2-removed-methods.20261204-B-SYMBOL-CLASS-IDENTITY.ts.removed` and `1-system-manual/_archive/deleted-code/telemetry-repository.followup2-removed-functions.20261204-B-SYMBOL-CLASS-IDENTITY.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-06 - `ReadyToBuyService.logSqeRejection` and the `logs/diagnostics/sqe_rejections.log` text file (with its logrotate stanza) - B-NETEV-REFUSAL-INSTRUMENT (row 152) P-3 (rule 18; ruling R-2), CC-A
**WHAT:** the private method `logSqeRejection(signal, reason, finalScore)` in `server/core/rtb/ready_to_buy_service.ts` and its one call in the batch-refresh SQE re-validation failure branch (the `[11.0E][SQE_REVALIDATION_FAIL]` branch). It appended one JSON line per B1 refusal to `logs/diagnostics/sqe_rejections.log` on staging. Also removed: that file's logrotate stanza (`comms-infra/staging/logrotate-dawntrader-app.conf`, B-DISK-FILE-TIERING amendment 3: size 10M, rotate 5), its line in `STORAGE_POLICY.md` and in the System Impact Map's app-log-rotation row, and the two B-ENTRY-GATE P9 tests that exercised it (`b-entry-gate-refresh-logs.test.ts`; the warn-once test is re-pointed at `logRtbTrace`).
**WHY:** pre-audit P-3 under Langston's ruling R-2: remove the text file once (1) the archive carries every field the text line held and (2) the archive's lifecycle lane is proven. Both held on 2026-12-06. (1) Field parity: the B1 `captureArchivedRefusal` row (P-2, commit `2b4fbea57`) carries the signal id, symbol, strategy, reason and final score the line held, plus the decision fields of the row-125 contract. (2) Lane: `data_archive_manifest` for `signal_eval_archive` returned `warm, active, 199 objects, 2026-05-05 to 2026-11-20, last write 2026-12-06 02:25:20Z` (the B75 sweep `b75-retention-sweep.ts:219` and export `b70-table-export.ts:46`). Origin: `git log -S logSqeRejection --reverse` gives `ed7d602eb` (2025-12-17, Directive 8.8.4-A3.R2's "temporary" diagnostic stream; `attached_assets/Pasted-Directive-8-8-4-A3-R2-...txt`). Its purpose, a durable record of why the refresh rejected a signal, is now served by the archive row, which is keyed, counted and lifecycle-managed.
**BLAST RADIUS (§9.5(a-ii)):** callers: `git grep -n logSqeRejection -- server shared client scripts` after the change returns one line, the new test's `toBeUndefined()` fence. State written: the text file only. Readers of that file: `git grep -n sqe_rejections -- server shared client scripts comms-infra deploy` returns only comments (the service's pointer comment, the conf's removal note, two test headers, and the historical list in `b-entry-gate-inc-b.test.ts:47`) and the new test's absence fence. No code, script, watcher or alert reads the file. Positive control, same instrument: `rtb_refresh_trace_` returns 2 lines in the service and 5 in the test. A wider sweep (excluding `*.md` and `_archive`) also hits the frozen directive in `attached_assets/`; the Markdown hits are completion-era batch documents and the `bridge/reference` chat archive, all history. tsc baseline unchanged.
**LEFT INTENTIONALLY:** `logRtbTrace`, `_diagnosticWriteWarned` and `warnDiagnosticWriteFailedOnce` (the trace still uses them, and the `node:fs` imports with them); the historical mentions in `bridge/reference/`, `attached_assets/`, `logs/validation/` and closed batch documents. **The leftover files on staging** (the current `logs/diagnostics/sqe_rejections.log` and its rotated `.gz` copies) stop growing at deploy; they are listed with sizes and disposed of, with a record, at this batch's Step 7, when `/etc/dawntrader/logrotate-app.conf` is also re-installed from the edited file per the `comms-infra/staging/README.md` install map (dt-deploy does not install it) and checked with `logrotate -d`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/ready_to_buy_service.logSqeRejection.20261206-B-NETEV-REFUSAL-INSTRUMENT.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-07 - `closed_trades.calibration_state` and `active_open_positions.calibration_state` (columns) - B-EPOCH-PARITY-FENCE (row 99) objective 9 / P9.1 (rule 18; pre-audit A9), CC-B
**WHAT:** the `calibration_state text NOT NULL DEFAULT 'pre_calibration_xstock_2026_05'` column on the two paper tables, dropped by `drizzle/migrations/2026-12-07-b-epoch-parity-fence-a.sql` section 5. Neither table's Drizzle definition in `shared/schema.ts` declared it, so no field is removed. Also removed: the column from the closed_trades column list of `scripts/codex-export/export-data.sql:28`.
**WHY:** P19-B4a C6 (`2026-06-14-p19-b4a-c6-paper-sim-calibration-state.sql`, written under the tables' former names `paper_sim_trades` / `paper_sim_open_positions`) added it so "the xStock aggregator can exclude the pre-calibration cohort from xStock closed-outcome evaluation"; its own comment called the flip to a post-calibration value "a future action". The flip never happened and no aggregator ever read the paper column: every row carries the same default, and the only reader at the ref was the Codex export script. This batch stamps both tables with `calibration_epoch` (objectives 1-3), which is the era marker the column was meant to be. 2026-11-13 (`b-close-writer-costs-drop-defaults.sql`) kept its default only because the default was the sole filler of a NOT NULL column no writer names; dropping the column removes that reason.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n calibration_state -- server shared client scripts`, tests and the inventory snapshot excluded, after the change: the hits are the `vts_open_trades` reader `resolveCalibrationState` and the `exit_strategy_alternates` writer and reader (`exit-strategy-replay-service.ts`, `exit-strategy-ablation-aggregator.ts`) and two comments (`vts-runner.ts`, `vts-service.ts`); none reads either paper table. Positive control, same instrument at `origin/migration/aws-supabase` before the change: `scripts/codex-export/export-data.sql:28`. **Window-safe:** old code names the column in no insert, so the drop breaks no old-code write during the migrate window. **State written:** the column itself, the same default on every row, so the drop loses no information. The migration's postcondition requires `calibration_state` on `vts_open_trades` only.
**LEFT INTENTIONALLY:** `vts_open_trades.calibration_state` and `exit_strategy_alternates.calibration_state` with their reader and writer (objective 10, Langston-confirmed); the applied migrations that created or named it (editing them would rewrite what was run); `scripts/inventory/items_v3.json` (a generated pre-live inventory snapshot, regenerated from `RUNNING_ISSUES.md`); the generated database map, which clears on its weekly regeneration after the migration runs; issue #173, whose subject is the `exit_strategy_alternates` writer's fail-open lookup, which this batch does not change.
**ARCHIVE:** the batch's tracked rollback (`2026-12-07-b-epoch-parity-fence-a-rollback.sql`) re-adds both columns with their default; git history holds the export line.
**COMMIT:** this entry rides the commit that carries the migration.

## 2026-12-13 - the Helsinki remover's own install record `/opt/helsinki-tmp-retention/installed.sha` (live file) and its enrolment in `dt-install-drift` - B-HELSINKI-DISK-RETENTION (KD-191, row 98) item 9 fold-in (2) (rule 18), CC-INFRA
**WHAT:** a 126 B root file on Helsinki, written 2026-12-04 17:23:51Z by the item-5 install, reading `2b819301dbffb114466b800ace5510bc8f131f04` / `2b819301… comms-infra/helsinki/helsinki-tmp-retention`. In the repo: its `private`-mode enrolment in `comms-infra/staging/dt-install-drift` (the comment at `:278-279` now says why it is gone) and the two fixture lines in `comms-infra/staging/tests/drift_tests.py` that created it, both removed at `c78d5e54a`.
**WHY:** it was stale from the moment item 9 installed `106d010f6` (it still named `2b819301`), and it duplicated the one record that is read: `dt-install-drift`'s `/var/lib/dt-install-drift/installed.sha`. Two records of one install is the shape where one goes stale silently, which is what happened. Langston's preference (§15), ruled PROCEED at `c78d5e54a` (`1581629273775542283`).
**BLAST RADIUS (§9.5(a-ii)):** readers: `git grep installed.sha -- comms-infra` named exactly two references to this path, the enrolment and the fixture, both removed; Langston widened it repo-wide (`dt-review grep @c78d5e54a 'installed\.sha'`, ~50 hits, zero code readers of this path). The remover never opens it (`STATE_DIR` holds `state.json` and `run.lock`). Writer: only the item-5 install, by hand; nothing rewrites it. Order mattered: deleting the file before the checker stopped enrolling it raises `MISSING` on the next drift run, so the new checker went on first.
**LIVE RETIREMENT (2026-12-13 ~11:48Z, box clock):** (i) `dt-install-drift` at `c78d5e54a` (blob `55222a817fe9`, git blob hash read from the installed file = the blob, both boxes) installed on staging and Helsinki, mode 0700 root, override line `c78d5e54a71593c5028af51519ed0610f24a1c97 comms-infra/staging/dt-install-drift` appended to each box's `/var/lib/dt-install-drift/installed.sha`; CI for the change: run `49103024707` at `149214b9a` (contains `97fa00fe5`), 4/4 per job, "Helsinki /tmp remover tests" step success. (ii) the file copied, compared byte-equal, then removed. (iii) `systemctl start dt-install-drift.service` on both: `dawntrader-staging: PASS` and `dawntrader-agent: PASS`, `Result=success`, exit 0, classes file one newline (no failure class); Helsinki listed every retention file OK at its install sha.
**LEFT INTENTIONALLY:** `/opt/helsinki-tmp-retention/state.json` and `run.lock` (the remover's live state); historical mentions of the file in this batch's Change List and progress records.
**ARCHIVE:** live copy `/root/ic_i9/bak/helsinki-tmp-retention.installed.sha` on Helsinki (kept until batch close), beside the pre-install checker `/root/ic_i9/bak/dt-install-drift.cdf5824` and record `/root/ic_i9/bak/dt-install-drift.installed.sha.pre` (staging holds the same two checker backups under its own `/root/ic_i9/bak/`). Repo: git history at `c78d5e54a^`.
**COMMIT:** the repo change is `c78d5e54a`; this entry records the live removal.

## 2026-12-13 - the duplicate `classifyTradeOutcome` and the `AblationOutcome` type in `server/scripts/replay-ablation.ts` - B-VTS-REPLAY-GAPS (#1265) P-6 (rule 18; pre-audit §5 P-6), CC-A
**WHAT:** the exported function `classifyTradeOutcome(pnl)` and the exported type `AblationOutcome` that stood after `runReplayAblation()` in `server/scripts/replay-ablation.ts`. The function was a copy of `classifyTradeOutcome` in `server/services/factor-replay-core.ts` (the same ±0.005 fraction thresholds); the type listed six outcome labels, two of which (`rejected`, `rejected_no_trade`) no writer has ever produced.
**WHY:** its own header called it a helper "used by future B67.1+ replay implementations"; none ever imported it. The one live classifier is the core's, which the nightly replay, the re-score and the factor backtest all reach through `decideReplayOutcome`. Keeping a second copy is how the two drift; this batch also replaces the label set (`unreplayable_no_trade`, `unreplayable_never_filled`, `unreplayable_closed_unpriced`, `unreplayable_result_unavailable` for VTS rows), so the old type would have documented a taxonomy the code no longer writes.
**BLAST RADIUS (§9.5(a-ii)):** callers: `git grep -n "AblationOutcome\|classifyTradeOutcome" -- server shared client scripts` after the change returns the core's own definition and use, the core test's import from the core (`b-new-33-factor-replay-core.test.ts`), and the removal comment in `replay-ablation.ts`; no importer of either name from `replay-ablation.ts`. Positive control, same instrument: the core test's `classifyTradeOutcome` import line is returned. **State written:** none; a pure function and a type.
**LEFT INTENTIONALLY:** the core's `classifyTradeOutcome` (the one classifier); the earlier archive `replay-ablation.legacy-vts-index.20261105-B-XSTOCK-CORRELATION-COLLECT.removed`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/replay-ablation.classifyTradeOutcome-AblationOutcome.20261213-B-VTS-REPLAY-GAPS.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-13 - `ActiveExecutionEngine.logExecutionAttempt`, `ActiveExecutionEngine.auditSignalId` and the two inner `execution_attempt_audit` writes (guardrail BLOCKED, OPENED) - B-OPEN-REFUSAL-DURABLE-ROW (row 8a, #1083) P3 (rule 18; pre-audit §7), CC-C
**WHAT:** in `server/services/active-execution-engine.ts`: the private method `logExecutionAttempt(audit)` (Phase 8.8.3-J, engine-gated: it skipped the insert when `isRunning` was false), the private method `auditSignalId(signal, decision)` (B-NETEV-REFUSAL-INSTRUMENT P-1), and their two callers — the BLOCKED write in the `GUARDRAIL_BLOCK` branch of `executeSimulatedTrade` and the OPENED write after a successful open. Also removed: the `logExecutionAttempt` stub on the fake engine in `server/tests/unit/b-entry-consumption-freshness-engine.test.ts` (two lines), which nothing called any more.
**WHY:** pre-audit §7 and P2/P3. The table recorded only two of a promotion's outcomes (opened, guardrail-blocked), from two places, and dropped a write whenever the engine was stopping. Every other reason a promoted signal fails to open left only the in-memory `rtbMetricsService` counter, which resets on restart. The batch replaces all of it with ONE writer, `recordPromotionAttemptRow` at the promotion choke point (after `finalizePromotion`, before the outcome branch), building the row with the pure `buildPromotionAttemptRow`: OPENED and BLOCKED keep their meaning and columns; every other outcome writes `REFUSED` with the stage, kind and `attempted`. The guardrail columns (`block_reason`, `block_detail`, levels, confidence) and the sizing columns now ride on `OpenOutcome.audit` to that writer, so no value the old writes held is lost. The not-running skip is deliberately NOT carried over (pre-audit §6 "Lost writes"): a promotion that completes after `stop()` began is a real outcome. `auditSignalId`'s rule (absent id ⇒ write NULL and warn, never refuse) moves into `buildPromotionAttemptRow` unchanged in behaviour, with the warn tagged `[B-OPEN-REFUSAL-DURABLE-ROW][AUDIT_SIGNAL_ID_ABSENT]`. Origin: Phase 8.8.3-J built the table as an "append-only diagnostic" of P3 decisions; B-NETEV-REFUSAL-INSTRUMENT P-1 added the attempt id. Both intents are kept; only the writer moved.
**BLAST RADIUS (§9.5(a-ii)):** `git grep -n "logExecutionAttempt\|auditSignalId" -- server shared client scripts` after the change: one hit, the new writer's docblock naming what it replaces. Positive control, same instrument at `origin/migration/aws-supabase` before the change (`1c4ac4a79`): the two method definitions, their two call sites, and the two test-stub lines. `git grep -n createExecutionAttemptAudit -- server shared client scripts` after the change: the storage interface and implementation, and exactly one engine caller, `recordPromotionAttemptRow`. tsc baseline 314 = 314. **State written:** `execution_attempt_audit` rows, now one per committed promotion from one site instead of up to one from each of two sites; the two existing readers in `server/storage.ts` see `BLOCKED` and `OPENED` unchanged (P7 keeps `totalAttempts` over those two decisions only).
**LEFT INTENTIONALLY:** `storage.createExecutionAttemptAudit` and the two readers (the new writer uses the first; P7 changes the metrics reader); the table and its existing columns; the `executionBlockReasonEnum` values; comments in closed batch documents naming the removed methods.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/active-execution-engine.logExecutionAttempt-auditSignalId.20261213-B-OPEN-REFUSAL-DURABLE-ROW.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.
## 2026-12-13 - the `global.globalPaperEngine` and `global.globalPaperOrchestrator` fallbacks in `getEngineByMode` / `getOrchestratorByMode` - B-OPEN-REFUSAL-DURABLE-ROW (row 8a, #1083) P12 (rule 18; pre-audit §12), CC-C
**WHAT:** in `server/services/active-engine-service.ts`, the second branch of each lookup: `if (mode === 'paper' && (global as any).globalPaperEngine) return (global as any).globalPaperEngine;` and the same shape for `globalPaperOrchestrator`. In the same edit both lookups now pass `mode` to `getGlobalActiveEngineManager(mode)`; before, they called it with no argument, which defaults to `'paper'`.
**WHY:** pre-audit §12. Nothing writes either global property: `routes.ts` declares a module-local `const globalPaperEngine` (handed to `CommandRouter`), which is not a property of `global`, and no `globalPaperOrchestrator` exists anywhere else. So both branches could never return. The missing `mode` was the live defect: with no live manager, `getEngineByMode('live')` and `getOrchestratorByMode('live')` returned the PAPER manager's engine and orchestrator, so the session-reset fallback (`active-session-reset.ts`, the manager-less branch) would reset paper session state for a live reset, and `checkPostResetState('live')` would audit paper. Latent until Phase 21; outcome-neutral for paper. §12 named `getEngineByMode`; the orchestrator lookup has the identical shape, the same two session-reset callers, and was folded in (disposition 1). Origin: Phase 8.8.3-B7.A added both as a manager-less fallback for the reset service, before P19-B4b D5 made the manager map per-mode.
**BLAST RADIUS (§9.5(a-ii)):** callers, all unchanged in behaviour for paper: `getEngineByMode` - `active-session-reset.ts` (two, pass `mode`), `routes.ts` diagnostics (two, pass `'paper'`); `getOrchestratorByMode` - `active-session-reset.ts` (two), `routes.ts` diagnostics (one), `xstock_spot/active-dispatch.ts` (one, `'paper'`), `trading-state-sync.ts` (one, `'paper'`); three unit-test mocks replace the function wholesale. `git grep -n "globalPaperEngine\|globalPaperOrchestrator" -- server shared client scripts` after the change: the two new docblocks naming the deletion, and the `routes.ts` module-local const with its `CommandRouter` field, which are a different object and stay. Positive control, same instrument at `1c4ac4a79`: the four lines of the two deleted branches as well. tsc baseline 314.
**LEFT INTENTIONALLY:** `routes.ts`'s module-local `globalPaperEngine` / `globalLiveEngine` and `CommandRouter`'s fields of the same names (a live object, not the global property; any retirement of the legacy `TradingEngine` pair is outside this batch).
**ARCHIVE:** git history (the two four-line branches; `git show 1c4ac4a79:server/services/active-engine-service.ts`, lines 370-400). No `.removed` copy: a four-line branch inside a surviving function.
**COMMIT:** this entry rides the commit that makes the change.

## 2026-12-23 - the legacy `PUT /api/guardrails` handler, `upsertGuardrails` (interface and implementation), the drizzle `guardrails` table definition, `insertGuardrailsSchema`, and the `Guardrails` / `InsertGuardrails` types - P19-B6.10 (row 185) Step 3 (rule 18; pre-audit C-4 and plan item 1), CC-A
**WHAT:** in `server/routes.ts`, the `apiRouter.put('/guardrails', …)` handler (Phase 27.F.17b) and the `insertGuardrailsSchema` name in the shared-schema import; in `server/storage.ts`, the `upsertGuardrails` declaration on `IStorage`, its throw-only implementation on `DatabaseStorage`, the `guardrails` table import and the two type imports; in `shared/schema.ts`, the `pgTable("guardrails", …)` definition, `insertGuardrailsSchema`, and `type InsertGuardrails` / `type Guardrails`. The table itself is retired by migration D (`2026-12-23-p19-b6-10-retire-legacy-guardrails-table.sql`), held for review in `Claude Comms and Packages/Batch Completion/P19_B6_10_EVIDENCE/migration-review/` until its slot.
**WHY:** every piece was dead or type-only. `upsertGuardrails` threw on every call, so the PUT always ended in its 400 `GUARDRAILS_SAVE_ERROR` branch and its later tuning-policy write and config broadcast never ran; settings are saved through `PUT /api/guardrails-v2`. The schema, insert schema and types served only that method. P19-B8.2 had retained the method and its one caller as a pair for this batch (`RUNNING_ISSUES` #436).
**BLAST RADIUS (§9.5(a-ii)):** the C-4 state-write census at shared `870f39491` (pre-audit) found no live writer, reader, mutator, deleter or scheduler of the table. Callers: `code-refs.mjs guardrails --file shared/schema.ts` at `27ad1345f` returned four references (the definition, `storage.ts:12`, `schema.ts:2703`, `schema.ts:3079`), all removed; `git grep` for `upsertGuardrails`, `insertGuardrailsSchema` and `InsertGuardrails` across `server shared client scripts tests e2e` returned only the removed lines, outside the archived export under `docs/current_state/`. No client sends a PUT to `/api/guardrails`: its three client references are the GET and two cache keys. State written by the deleted code: the PUT's tuning-policy write and broadcast were unreachable after the throw, so no reader loses a writer. tsc 313 before and after (baseline unchanged). The ten tests that read these files pass (179 passed, 4 skipped). New fence `server/tests/unit/p19-b6-10-legacy-guardrails-retire.test.ts`: each absence predicate first matches the archived copies, then finds no carrier under `server/`, `shared/`, `client/src`; with `HEAD`'s `routes.ts` restored it fails on the legacy PUT.
**LEFT INTENTIONALLY:** the compatibility `GET /api/guardrails` (serves the V2 row; held open on the A1 caller question) and its client readers; the whole V2 path; the `audit_entity_type` label `guardrails` (A3); `config-update-service.ts` and `state-awareness.ts`'s own `getGuardrails` symbols, which read `guardrails_v2`; the `'guardrails'` `ConfigType` value; the archived export under `docs/current_state/`; `user_goals_audit`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/` — `routes.putGuardrails`, `storage.IStorage.upsertGuardrails`, `storage.DatabaseStorage.upsertGuardrails`, `schema.guardrails`, `schema.insertGuardrailsSchema`, `schema.GuardrailsTypes`, each `.20261223-P19-B6.10.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-23 - the `mfe` / `mae` columns' schema lines on `trades` and `paper_trades`, and the `avgMFE` / `avgMAE` averages in `PaperMetricsService.getPerformanceByStrategy` - B-EXCURSION-RECORD (row 104) P7a (rule 18; pre-audit section 7, A12), CC-B
**WHAT:** in `shared/schema.ts`, the two `mfe: decimal("mfe", ...)` / `mae: decimal("mae", ...)` column lines on `trades` and on `paper_trades`; in `server/services/paper-metrics.ts`, the `avgMFE` / `avgMAE` return-type fields, the two `parseFloat(t.mfe || '0')` / `parseFloat(t.mae || '0')` average blocks and the two response fields. The database columns stay until P7b, a second deploy whose migration drops them (`DROP COLUMN IF EXISTS`), so the old process never runs against a table without them across a restart gap.
**WHY:** pre-audit section 7 and provenance section 1: no writer of either column has ever existed, so both are empty and the averages always served a false 0.00 for "unknown". The excursion record (`trade_excursion_record`, this batch) is the honest replacement: it is computed from the bars after close and refuses rather than reporting zero.
**BLAST RADIUS (section 9.5(a-ii)):** state written by the removed code: none (it only read). Readers of the removed response fields: `getPerformanceByStrategy` has one caller, `routes.ts` `GET /api/paper/metrics` (`:4934` inside `:4924` at `4ed76ff62`); the client calls the sibling `/paper/metrics/*` routes and never this one, and 0 client lines name either field (A12). All 5 database views read: none names either column. After the change, `git grep -n "avgMFE\|avgMAE\|\.mfe\b\|\.mae\b" -- server client shared` returns nothing; positive control, the same search at `b13133cd9` returns the eight removed lines.
**LEFT INTENTIONALLY:** the two database columns (P7b drops them in the next deploy, after a read-only emptiness and reader pre-flight); `stage-b-validator.ts`'s own local simulated MFE/MAE (it never touched the columns and is not a reader of them); `GET /api/paper/metrics` itself (it still serves the other fields).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/paper-metrics.avgMFE-avgMAE.schema.mfe-mae.20261223-B-EXCURSION-RECORD.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-23 - the archive writers' shed of the OLDEST rows (bar and ticker), the ticker writer's whole-batch put-back (`unshift`), the drain's one-millisecond spin, `alertWriterShed`, and the ticker writer's `tickerInFlight` set with `trackedTickerFlush` - B-ARCHIVE-WRITER-LIFECYCLE (row 119) increment A, P1-P3 (rule 18; pre-audit increment A, Langston's seven conditions 1585277491013095508), CC-C
**WHAT:** in `server/services/passive-archive/ohlc-batch-writer.ts`, the `else if (buf.length > RETRY_BUFFER_MAX)` branch of the failed-flush path that spliced the oldest rows off a non-xStock buffer; the `while (Date.now() === residueMarkMs)` spin in `drainArchiveBuffersForShutdown`; `alertWriterShed`, replaced by `alertWriterRefusal` (same dedupe key `${writer}-writer-shed-${cls}`, now counting NEW rows refused at intake). In `ticker-batch-writer.ts`, the transient catch's `buf.unshift(...rows)` and the shed after it; the `tickerInFlight` set and `trackedTickerFlush`, replaced by one flight per class with coalescing.
**WHY:** P1 moves the bound to intake and refuses the newest row instead of dropping the oldest after the fact. P2 makes each writer remove only rows it wrote, by identity, so a failed write never has to put rows back; the ticker writer now removes each chunk as it commits, so the put-back (which re-queued committed chunks ahead of newer rows) has nothing left to do. P3 closes intake for all eight buffers before the final flushes, so no row can arrive after the residue mark and the spin that separated late arrivals has nothing left to separate.
**BLAST RADIUS (section 9.5(a-ii)):** state written by the removed code: the buffers (still written, now only at intake and by identity removal); the shed alert row (the refusal alert writes the same dedupe key, so its existing open rows still block and resolve as before; `clearShedAlertLatch` keeps its callers); the `tickerInFlight` set (its one reader, `stopTickerWriter`, now awaits the per-class flight map). After the change, `git grep -n "trackedTickerFlush\|alertWriterShed\|/\* spin \*/\|buf.unshift(...rows)"` over `server` and `scripts`, tests excluded, returns nothing; positive control, the same search at `948c8924e` returns 17 lines. Tests: the eight archive test files plus the new `b-archive-writer-lifecycle.test.ts`, 184 of 184 passing; tsc at baseline (313).
**LEFT INTENTIONALLY:** the xStock fail-stop branch (it preserves every row and pages; P1 does not apply to xStock bars, which have their own immutable revision writer); `RETRY_BUFFER_MAX` (it is now the intake bound's value for every buffer, `INTAKE_BOUND`).
**ARCHIVE:** `1-system-manual/_archive/deleted-code/archive-writer.shed-unshift-spin-tickerInFlight.20261223-B-ARCHIVE-WRITER-LIFECYCLE.ts.removed`.
**COMMIT:** this entry rides the commit that makes the deletion.

## 2026-12-23 - `FeatureEnrichmentService.calculateSentimentScore()` and the `sentimentScore` field of `EnrichedFeatures` - B-NEWS-ALTDATA-LAYER (row 124c) objective 6, increment 1 (rule 18; pre-audit A1-A5), CC-C

**WHAT:** the private method `calculateSentimentScore(symbol)` in `server/services/feature-enrichment.ts` (body `return 0.5;`), the `sentimentScore: number` field of the exported `EnrichedFeatures` interface, its assignment in `enrichFeatures`, and `sentimentScore: 0.5` in `getDefaultFeatures`. The file stays live: it still serves RSI, SMA slope, volume delta, momentum index and sector correlation on `GET /api/learning/features/:symbol`, and the formula audit still calls three of its private methods.
**WHY:** a constant since birth. Introduced at `49bdf09ad` (2025-10-06, Replit agent) as "sentiment score" in a list of indicators, the body was `return 0.5;` then and never changed (two commits have ever touched the file). Every result this service has returned carried 0.5, so the field told a reader nothing while looking like a measurement. The batch's real news capture (objectives 1-5) is designed not to route through this service.
**BLAST RADIUS:** §9.5(a-ii) state-write census — the only state written is the field in the route's JSON body. Readers: `EnrichedFeatures` has 3 references, all in the file (code search); `sentimentScore` appears in no other source file in the repository (Langston re-ran this over the whole tree, Step 2 ruling, Discord `1585418197526646875`); no client, script or test calls `/learning/features` (one hit, a frozen export under `docs/current_state/`); the staging nginx access logs 2026-12-09 to 2026-12-23 hold 0 requests to the route against 83 to `/api/learning/` (positive control). Database: no column matches `%sentiment%` and `feature_snapshots` (the only table this service ever wrote, via the method deleted 2026-08-18) was dropped at `94f3869f6` (Langston, same ruling). tsc unchanged at 313 errors before and after. The formula audit's `as any` calls to `calculateRSI`, `calculateSMASlope` and `calculateVolumeDelta` are untouched and now fenced by `server/tests/unit/b-news-altdata-sentiment-stub-removal.test.ts`.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/feature-enrichment.calculateSentimentScore.20261223-B-NEWS-ALTDATA-LAYER.ts.removed` (the five removed lines, verbatim from `65ada5ded`); git history at the removing commit is authoritative.
**Left intentionally:** the drizzle snapshot files and shipped SQL that still name `feature_snapshots.sentiment_score` — shipped migrations, already homed under `#1006`.

## 2026-12-24 - the P10 measured-replay launcher `token-watch/tools/p10_measured_replay.py`, its self-test `p10_measured_replay_selftest.py`, and the custody folder `token-watch/tools/p10_custody/` (README, `measure_followup_memory.py`, `replay_followup_startup.py`, and `store.candidate.py`, removed one commit earlier) - B-TOKEN-WATCH-FOLLOWUP-MEMORY P10 Step 9 (rule 18; Langston F-8, retirement approved 1585679870808039666), CC-INFRA

**WHAT:** the one-shot launcher that replayed the follow-up against a copy of the store on 2026-12-24 (KD-265) with byte-pinned custody copies of the measuring tools and the candidate `store.py`; its Linux self-test; and the custody folder. The two `not_harnesses` rows in `scripts/crew-tooling/mutation-anchor-manifest.json` that named the custody copies go in the same commit.
**WHY:** its job is done — the replay ran once under KD-265 and its result is recorded in the Change List. Langston's F-8 deleted `store.candidate.py` (the candidate's bytes are now `token-watch/store.py` itself), which left the launcher's `CANDIDATE` pin and self-test item 15 pointing at a file that no longer exists. Kept, it is a tool that refuses to run and a test that fails; KD-271 permits no second replay, so nothing would re-arm it.
**BLAST RADIUS (§9.5(a-ii)):** state the removed code wrote: replay receipts under its own test root and the reviewed receipts already copied to `/srv/token-watch-review/` — no reader in the package. Install: none of the files is installed (`token-watch/deploy/install_storage.sh` OPS, PINNED, CORE and TOOLS name none of them; Langston checked the same lines at `542c9b9de076f002f0fb5b00477f85e1c5542e18`). CI: `ci.yml` runs none of them. References at the deleting commit, code search outside reports and the archive: the two manifest rows (removed here), one cadence comment in `token-watch/measured_run.py` (reworded here), and three historical `DEPLOY_WINDOWS.jsonl` rows (append-only, left). Control: with the two manifest rows restored and the files gone, `mutation-anchor-check.mjs --ci` exits 1 naming both as STALE; without them it exits 0.
**LEFT INTENTIONALLY:** `token-watch/tools/measure_followup_memory.py` (the production tool, still installed); the KD-265 receipts on staging (`/root/ic_p10m`, `/root/ic_p10`, `/home/deploy/ic_p10_receipts`), removed at the batch close; the Change List sections that describe the replay.
**ARCHIVE:** `1-system-manual/_archive/deleted-code/token-watch.tools.{p10_measured_replay,p10_measured_replay_selftest,p10_custody.README,p10_custody.measure_followup_memory,p10_custody.replay_followup_startup,p10_custody.store.candidate}.20261224-B-TOKEN-WATCH-FOLLOWUP-MEMORY.{py,md}.removed` — each byte-identical to its last committed blob (git object ids compared, 6 of 6).
**COMMIT:** this entry rides the commit that makes the deletion.
