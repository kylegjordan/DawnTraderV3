# B-DB-REACHABILITY-ALERT (#1217) — Step 4 change list

**READY AT:** `0cb86c2b868a13a2649ce6b80fcfc66abfb8adad` (code), on `origin/migration/aws-supabase` via merge `8387bb69b`.

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `non_architecture` (scope header, line 3) |
| ii | **DOC SET** | SCOPE — present, `Claude Comms and Packages/Scope Files/B_DB_REACHABILITY_ALERT_SCOPE.md` · PRE_AUDIT — present, `Claude Comms and Packages/Scope Files/B_DB_REACHABILITY_ALERT_PRE_AUDIT.md` · COMPLETION_REPORT — absent (Step 11) · BATCH_CATALOG, PHASE_HISTORY — absent (Step 10) · SYSTEM_IMPACT_MAP, SYSTEM_MANUAL — judged APPLICABLE in scope §6, absent until Step 10 · PHASE_19_PLAN / memory files / Langston MEMORY — Step 10 |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_DB_REACHABILITY_ALERT_PRE_AUDIT.md` — r3 PROCEED `1578369340648980562` at `8fcd3595f`, C-1..C-3 |

## Change set (all five files, including the new untracked one)

| file | kind | lines |
|---|---|---|
| `server/db-reachability-probe.ts` | NEW | +38 |
| `server/services/health-monitor.ts` | MODIFIED | +6 |
| `server/db-pool-alerts.ts` | MODIFIED | +218 −10 |
| `server/tests/unit/b-db-pool-alerts.test.ts` | MODIFIED | +320 (21 new cases) |
| `.../B_DB_REACHABILITY_ALERT_PRE_AUDIT.md` | MODIFIED | C-3 cite + §8 line |

Local: vitest `b-db-pool-alerts.test.ts` 54/54; `check-tsc-baseline` 314 = 314.

## The three conditions, with the hunk that meets each

### C-1 — additive fold; subtract only after a merge that returned a row; keep on throw; preserve first_*

`counted()` (db-pool-alerts.ts, family (e)):
```ts
failed_beats: (Number(cur.failed_beats) || 0) + s.failed,
inconclusive_beats: (Number(cur.inconclusive_beats) || 0) + s.inconclusive,
discarded_beats: (Number(cur.discarded_beats) || 0) + s.discarded,
fires: (Number(cur.fires ?? 1) || 0) + s.fires,
first_fail_at: cur.first_fail_at ?? iso(firstFailAt),
first_error: cur.first_error ?? firstError?.text ?? null,
```
`fold()`:
```ts
const snap = { ...d };
const merged = row ? await safe('fold unreachable', deps.merge(row.id, (cur) => counted(cur, snap, now))) : null;
if (merged === undefined) return; // the merge threw: keep the deltas for the next fold
if (merged === null) { known.delete(unreachKey); pending.delete(unreachKey); rowFirstFailAt = null;
  if (failRun >= UNREACH_FIRE_N) await fire(now); return; }
d.failed -= snap.failed; d.inconclusive -= snap.inconclusive; d.discarded -= snap.discarded; d.fires -= snap.fires;
```
`safe()` — BEFORE / AFTER (found by the merge-throw test: the old form resolved to whatever `log` returned, so a harness logger returning a number made a throw look like a landed merge):
```ts
// BEFORE
const safe = (what, p) => p.catch((e) => log(`... ${what} failed: ...`));
// AFTER
const safe = (what, p): Promise<unknown> => p.catch((e) => { log(`... ${what} failed: ...`); return undefined; });
```
Tests: inherited 400 + 3 → 403; throw keeps deltas (next fold lands FIRE_N+10); merge→null forgets and re-fires.

### C-2 — 25 s gate before every openRow
```ts
// fold
if (!known.has(unreachKey) || now - lastFoldAt < IDLE_IN_TX_POLL_MS) return;
...
lastFoldAt = now;
const row = deps.openRow(unreachKey);
// tryClear (clear() is the only other openRow on this family)
if (okRun < UNREACH_CLEAR_M || !known.has(unreachKey) || now - lastClearTryAt < IDLE_IN_TX_POLL_MS) return;
lastClearTryAt = now;
// blind clear in handle()
if (known.has(UNREACH_BLIND_KEY) && now - lastBlindClearTryAt >= IDLE_IN_TX_POLL_MS) { ... clear(...) }
```
The only ungated `openRow` calls on these keys are the start-time seed (`known`, once per process).

### C-3 — pre-audit
`:544` → `:545` at lines 99 and 160 (re-read at the ref: `:545` is `openRow: (key) => sa.readAllAlerts().find(...)`); §8 line records r3 PROCEED with C-1..C-3.

## Judgement calls to attack

1. **The clear's closing patch is best-effort.** In `clear(key, patch)`, if the patch merge throws, `safe` logs it and the resolve still runs — the row closes without its closing counts/span. I chose "the page clears" over "the page stays open because its metadata write failed". Wrong call?
2. **The mint carries the episode's accumulated counts** (`failed_beats: d.failed` = 3 plus any inconclusive/discarded seen before the mint), then `zero()`. So the first row already says 3 failed, not 0.
3. **`fire()` on an already-known key** increments `d.fires` and goes through the gated fold — a re-fire inside 25 s of the last fold lands on the next fold, not immediately.
4. **Discarded beats call `fold`** too (gated), so a late older beat can trigger the 25 s write if one is due.
5. **Blind key on a disabled monitor is minted once at start** (`ENGINE_HEALTH_MONITOR_ENABLED=false`) and never cleared by this process — only a restart with the monitor on, plus a beat, clears it.

## Not in this diff (by plan)
No deploy before B-ENTRY-GATE closes (KD-87/185). SIM / System Manual / catalog updates are Step 10.
