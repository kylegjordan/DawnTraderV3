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

## Step 4 verdict — Langston PROCEED (msg `1578390713304092781`, 2026-12-04)
C-1, C-2, C-3 verified at `0cb86c2b8`. Judgement calls 1-3 affirmed; 5 accepted with a correction: the disabled-monitor blind key is the one blind key a human resolve silences for the process life (it mints once, no re-mint timer). Not on the live path (heartbeat measured live, 459 beats, latest 12:39:36Z).

**Carried, with homes:**
| item | kind | home |
|---|---|---|
| F-1 positive control for the 7-day window (`DEPLOY_WINDOWS.jsonl:106`): produce a real `db-unreachable:` row through the real `addAlert` path at or before window open, OR the close states the live mint arm is unexercised and the 7-day zero is not evidence it fires (#661 leg 3) | forward condition | Step 7 / Step 11 of this batch |
| N-1 stamp `lastResultAt`/`everReported` in the subscriber callback, not on the serialised chain (`:605`), so a stalled handler does not mint a blind row blaming the health monitor | non-blocking | pre-deploy fold at Step 9, re-reviewed with the diff |
| N-2 module comment: `UNREACH_BLIND_KEY` sits inside `UNREACH_PREFIX` (like `RESTART_BLIND_KEY`, unlike `UNENCRYPTED_BLIND_KEY`); a future prefix sweep must exclude it | non-blocking | same fold |
| N-3 `log()` in `fire()`'s `if (!e) return` (`:583`) | non-blocking | same fold |
| J-5 disabled branch: same 30 s re-mint poll as the other blind keys, or a stated limit | non-blocking | same fold (re-mint poll preferred) |

Deploy stays held until B-ENTRY-GATE closes (KD-87/185), so the fold lands before any staging exposure.

## Step 9 pre-deploy fold — N-1, N-2, N-3, J-5 (`3d0bada8a`, merged in `fa8332ab7`)

All four carried items folded in one commit; Langston re-reviewed the diff at the ref and ruled **PROCEED** (Discord `1578430441231220770`), each item re-read independently. He priced J-5's re-mint poll (the dedupe check reads the whole alert ledger under its lock, 69-80 ms every 30 s while the monitor is off) and asked no change. Tests 55/55 and tsc 314 = 314 are reported fact until CI grades a run containing `3d0bada8a`; runs `47361970951` and `47362905565` were cancelled by newer pushes and do not count.

| item | disposition |
|---|---|
| **D-1** (Langston, non-blocking): `mintOff` never re-reads `probe.disabled()` | **No work — withdrawn, citing the code.** The monitor's own switch is read once when its module loads (`server/services/health-monitor.ts:180`, `DEFAULT_CONFIG.enabled`), the one instance is built with no override (`:1501`, `:235`), and nothing in `server/` writes `ENGINE_HEALTH_MONITOR_ENABLED` (`git grep` at `f9ee9bd80`: two readers, no writer). A monitor that starts switched off stays off for the life of the process, so a re-check inside `mintOff` cannot change the outcome. If a runtime switch is ever added, this re-check goes in with it. |

## Step 7 and the #707 bar fix (2026-12-28, NEW; MASTER_PLAN NEW item 5h)

No effect. This batch's Step 7 reads database reachability alerts, not xStock signal volume, so the #707 bar fix does not move its window.
