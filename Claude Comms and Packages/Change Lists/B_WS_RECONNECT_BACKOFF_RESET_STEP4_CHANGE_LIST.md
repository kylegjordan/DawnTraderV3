# B-WS-RECONNECT-BACKOFF-RESET (#1209, row 3a2) — STEP 4 CHANGE LIST

**Graded ref:** `7f557e05a8c6effa6fe4e99e92a2f85b5b8a17e7` on review branch `migration/cc-b-1209-reconnect-thresholds-step3` (base `5a7f8cb1e`, the Step 2 foundation). Code commit `47c837a48`, retained-cache tests `7f557e05a`. CI at the graded ref: cited in the dispatch.
**Diff:** `git diff 5a7f8cb1e 7f557e05a` — 9 files, +642 / −35. No untracked files belong to the change set (`git status --porcelain` at the topic head shows only `.claude/launch.json`, which is local config and never committed).

## Dispatch header

| field | value |
|---|---|
| **i. Declared change-class** | `architecture` (scope header, unchanged) |
| **ii. Doc set for that class** | `SCOPE` — present, `Claude Comms and Packages/Scope Files/B_WS_RECONNECT_BACKOFF_RESET_SCOPE.md` · `PRE_AUDIT` — present, same folder, `B_WS_RECONNECT_BACKOFF_RESET_PRE_AUDIT.md` (Step 3 record section at shared `5b9e0afe4`) · `COMPLETION_REPORT` — absent, Step 11 · `BATCH_CATALOG` — absent, Step 10 · `PHASE_HISTORY` — absent, Step 10 · `SYSTEM_MANUAL` — absent, Step 10 owes the §16 settings paragraph and the Phase 7 section (both still describe the env-configurable cutoffs) · `SYSTEM_IMPACT_MAP` — absent, Step 10 owes S21 (two rows, the crew alert, the held clear) · `PHASE_19_PLAN`, shared `MEMORY.md` + `MEMORY_CC_B.md`, Langston `MEMORY.md` — Step 10 |
| **iii. Step 2 reference** | `Claude Comms and Packages/Scope Files/B_WS_RECONNECT_BACKOFF_RESET_PRE_AUDIT.md`, PROCEED `1585074823615483975` at `679b52abc`; Step 3 narrowing approved `1585076738814247026` with Asks A–C |

## What changed, by file

### NEW `drizzle/migrations/2026-12-23-b-ws-reconnect-thresholds.sql` (+ MANIFEST line)
Inserts `feed_health` `warning_reconnects` = 3 and `critical_reconnects` = 5 at (exchange `*`, `crypto_spot`, strategy `*`, regime `*`), `ON CONFLICT … DO NOTHING`, then a `DO` block that refuses (rolls back) unless both exact rows exist as JSON numbers, integers ≤ 2^53−1, with `1 <= w < c`. NOTICE when a kept pair differs from 3/5 or when reconnect rows exist at another key. Derivation of 3/5: INFRA value-only readback `1584910970403291178` (both env overrides absent on the serving build) — the batch moves the authority, not the numbers.

### NEW `…-rollback.sql` (tracked, not in MANIFEST)
Deletes only rows at the exact key whose `updated_by = 'b-ws-reconnect-backoff-reset'` AND whose values are still 3 and 5; NOTICEs any it leaves (changed or foreign-owned).

### MODIFIED `server/services/feed-integrity-monitor.ts`
BEFORE (constructor defaults):
```ts
warningReconnects: parseInt(process.env.FEED_WARNING_RECONNECTS || '3'),
criticalReconnects: parseInt(process.env.FEED_CRITICAL_RECONNECTS || '5'),
```
AFTER — the pair is read every report from one class rowset, exact key only:
```ts
export function readReconnectPair(): ReconnectPairResult {
  let rows;
  try { rows = getCachedModuleRowsForAssetClass('feed_health', 'crypto_spot'); }
  catch (err) { return { ok: false, reason: 'config_cold', detail: … }; }
  const exact = (name) => rows.filter((r) => r.constantName === name && r.exchange === '*' && r.strategy === '*' && r.regime === '*');
  … absent ⇒ config_missing · not safe integers or !(1 <= w < c) ⇒ config_invalid
  return { ok: true, warning: wv, critical: cv };
}
```
Evaluated once per report:
```ts
private evaluateReconnect(conn): ReconnectReading {
  const pair = readReconnectPair();
  if (!pair.ok) return { graded: false, notGradedReason: pair.reason, …, status: 'healthy' };   // fold-neutral sentinel
  const latest = this.healthHistory[this.healthHistory.length - 1];
  const measured = conn.basis === 'ring' || (latest !== undefined && latest.measured);
  if (!measured) return { graded: false, notGradedReason: 'baseline_only', …, status: 'healthy' };
  const status = conn.count >= pair.critical ? 'critical' : conn.count >= pair.warning ? 'warning' : 'healthy';
  return { graded: true, …, status };
}
```
Snapshot gains `measured = this.lastReconnectsCompleted !== null` (taken before the baseline is overwritten) and `reconnectGraded`; `wasHealthy` uses the same `evaluateReconnect`. Issue lines (Ask A):
```ts
if (!rc.graded) {
  if (rc.notGradedReason === 'baseline_only') issues.push(`Info: reconnects NOT GRADED (baseline_only: …)`);
  else if (RECONNECT_CONFIG_REASONS.has(rc.notGradedReason)) issues.push(`Warning: reconnects NOT GRADED (${reason}: ${detail}); feed alert episodes are held, not cleared, until the feed_health reconnect thresholds are fixed`);
} else if (rc.status === 'critical') … (threshold: ${rc.criticalReconnects}) … else if warning … (threshold: ${rc.warningReconnects})
```
Summary line appends ` NOT GRADED (<reason>)` when ungraded.

### MODIFIED `server/jobs/feed-integrity-auto-check.ts`
BEFORE:
```ts
if (metrics.status === 'healthy') {
  const was = monitor.getLastStatus();
  const cleared = await AlertsService.acknowledgeFeedHealthAlerts();
```
AFTER:
```ts
await pageReconnectConfig(metrics.reconnect);
if (metrics.status === 'healthy' && !metrics.reconnect.graded) {
  console.log(`[FeedIntegrity][HOLD] liveness healthy, reconnects NOT GRADED (${reason}) — feed alert episodes held, recorded status … unchanged`);
}
if (metrics.status === 'healthy' && metrics.reconnect.graded) {
  const was = monitor.getLastStatus();
  const cleared = await AlertsService.acknowledgeFeedHealthAlerts();
```
Ask C carrier — `pageReconnectConfig` raises one crew system alert per episode via `addAlert` (`server/services/system-alerts.ts`): `dedupe_key: 'feed-health-reconnect-config-unusable'`, `category: 'breakage'`, `severity: 'warning'`, body ends "THEN RESOLVE THIS ROW by hand — it has no in-app clear". In-process latch; reset when the reading is no longer a settings reason, and on a write failure (retried next cycle). Dormant report carries `reconnect: { graded: false, notGradedReason: 'dormant', … }` and never pages. The non-healthy (`shouldSendAlert`) branch is unchanged.

### Tests
- NEW `server/tests/unit/b-ws-reconnect-thresholds.test.ts` — 30, on the real module-constants cache (`_seedModuleCacheForTests`). Reader: exact, wrong class, wildcard class, exchange- and strategy-specific, mixed, partial, none, mistyped, fractional, inverted, equal, zero, unsafe, cold, retained cache through a failed refresh, successful refresh that removes the pair. Grading: 2/3/5 and 3/4/7 on interval and ready ring, settings change on the same window, baseline-only, after `reset()`, unusable pair under a measured burst of 9. Job: restore while warming (one clear, then idempotent), held clear + one crew alert, write-failure retry, latch re-arm, liveness mint while ungraded, equal-status cooldown control, dormant.
- MODIFIED `b-book-checksum-circuit-breaker.test.ts` — `24-time` (heartbeat-timeout series at 999/1000 and 1999/2000 ms, reset to 999/1000 after an accepted open, `reconnectsCompleted` +1) and `24-cap` (59,999/60,000 ms at `reconnectRetries=10`).
- MODIFIED `b-feed-health-grade-arm.test.ts` (fixture gains a graded `reconnect`; stubs the alert sink) and `b-feed-health-grade-arm-step9.test.ts` (mock gains `getCachedModuleRowsForAssetClass` with 3/5).

## Evidence (owner runs, local, at the topic refs)
- Feed-health suites 35/35; new file 30/30; adapter `-t "24"` pass; 53-file related run 958 pass, 8 timeouts under load that pass alone (153/153 across those 6 files). tsc baseline 314 = 314.
- Mutation: remove the hold ⇒ 3 fail; remove the exchange filter ⇒ 1 fail; remove the `measured` check ⇒ 2 fail. Restored and `cmp`-verified.
- Local disposable PostgreSQL 17.5: seed, repeat, kept 4/7 with notice, six refused invalid pairs, partial fill, other-key notice, rollback of own unchanged rows only — 7/7 groups. Script untracked (`.git/t20-pg17-tools/row1209-seed-proof.cjs`, sha256 `e8662554…f367c2`), owner evidence, NOT RE-READ.

## Judgement calls to attack
1. **The fold-neutral sentinel.** An ungraded term carries `status: 'healthy'`. Every consumer of `metrics.status` or `wasHealthy` therefore reads "healthy" for "liveness healthy, reconnects unknown". The job is guarded; the read route, the card, the letter and `parity-gate.ts` (rolling uptime) are not touched. Is there a consumer of `status` other than the job's clear that should have been guarded?
2. **In-process latch.** After a restart under a persistent settings problem the job calls `addAlert` again; I rely on the queue's non-terminal dedupe to keep one open row. Is that the right reliance, or should the latch be durable?
3. **`measured` instead of `healthHistory.length === 1`.** Deviation from the plan text, recorded with reason in the pre-audit Step 3 record: `reset()` empties history but keeps the counter baseline.
4. **The alert fires from the manual run route too** (`routes.ts` GET run invokes the same job). Intended: a settings problem is the same problem whichever trigger finds it.
5. **Not newly covered:** `episodeClosedAt` stamping and cross-user reach remain pinned by the unchanged integration test `server/tests/integration/b-alert-insert-contract-db.test.ts`; deliberate stop and admin clear are unchanged code; no-admin and check-failed were not re-run under an ungraded term.
6. **Two consequences of the hold, found before dispatch (a second reader, claim-only, re-derived by me at the ref).**
   (a) **A dismissed held row stays silent on an identical recurrence.** The upsert keeps `acknowledged` unless `episodeClosedAt` is set (`alerts-service.ts:82-90`); a held episode is never closed. So during a persistent settings problem: liveness warning mints row R → a person dismisses R → liveness recovers (ungraded, held) → fails again with identical text → R is refreshed and stays acknowledged. Before, the healthy cycle closed R and the recurrence re-surfaced. The recorded status is also not reset, so a same-status recurrence inside the 300 s cooldown writes nothing (`feed-integrity-monitor.ts:750-757`). Narrow: needs a human dismissal during a settings problem that is itself paging the crew (Ask C). My recommendation: accept and record as a residual; it is what holding an episode means.
   (b) **The NOT GRADED line enters the alert's identity.** The job builds the alert `message` from `report.issues` (`feed-integrity-auto-check.ts:220`) and the message is part of the dedupe key (`alerts-service.ts:83`). So a liveness alert raised in an ungraded cycle and the same problem in a graded cycle are two rows; at every restart with liveness already bad, the first cycle's row carries the `Info: … baseline_only` line and the second cycle's does not. Both are cleared together by the one global clear, so nothing is stranded, but it is row churn and the Info line reaches the user-facing alert text. Options: keep (honest, Ask A as written), or leave the NOT GRADED lines out of the alert message while keeping them in the report. My recommendation: keep the Warning (config) line in the message, leave out the `baseline_only` Info line. **Not changed yet — your call.**

REVIEWER: claim-only · "what other states are consistent with: an ungraded cycle never clears or records healthy, and liveness still mints as before" · hits (a), (b), plus pre-existing reset/acknowledge routes and the restart default (not new) · re-derived y (code read at `7f557e05a`)
