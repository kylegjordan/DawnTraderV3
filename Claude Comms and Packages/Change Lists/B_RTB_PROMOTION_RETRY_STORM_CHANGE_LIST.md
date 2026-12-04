# B-RTB-PROMOTION-RETRY-STORM — STEP 4 CHANGE LIST (code review)

**Owner:** CC-B (NEW Claude) · **Issue:** #1136 · **Plan row:** SPRINT_TO_LIVE_PLAN 9j (CC-B list 2a) · **Kyle:** KD-185 (Steps 3-5 now; staging deploy waits for B-ENTRY-GATE to close, KD-87)
**Code commits:** `e940b958592b34233b4952ea4b67835b76dd956c` (build, 36 files, +2133/−469) · `76cf0ac28` (P11 fence, +31 test lines) · the commit carrying THIS file (two comment-only citation fixes, below).
**Graded ref:** `origin/migration/aws-supabase` at the commit carrying this file — the exact 40-char sha is in the dispatch post. Every `path:line` below is at that ref.

## DISPATCH HEADER

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (scope header, verbatim) |
| ii | **DOC SET, ROW BY ROW** | table below — complete for `architecture` |
| iii | **STEP-2 REFERENCE** | `Claude Comms and Packages/Scope Files/B_RTB_PROMOTION_RETRY_STORM_PRE_AUDIT.md` — "PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN (r1)"; §8 r2 overrides §0-7; your r2 PROCEED is §9 (Discord `1571872795065978991`); R3 r2 ruling §12 (`1571888034700337274`) |

| document | required for architecture? | state at this ref |
|---|---|---|
| batch SCOPE | REQUIRED | **present** — `Claude Comms and Packages/Scope Files/B_RTB_PROMOTION_RETRY_STORM_SCOPE.md` |
| batch PRE_AUDIT | REQUIRED | **present** — path in field iii |
| COMPLETION_REPORT | REQUIRED | **absent** — written at Step 11 |
| BATCH_CATALOG.md | REQUIRED | **absent** — Step 10 |
| PHASE_HISTORY.md | REQUIRED | **absent** — Step 10 |
| SYSTEM_MANUAL.md | REQUIRED | **present** — +50 lines, §19.2 / §19.3 (claim-hold-finalize, verdict table, cap and park) |
| SYSTEM_IMPACT_MAP.md | REQUIRED | **present** — §4.3, the S32 row, the S23 note |
| SPRINT_TO_LIVE_PLAN row 9j · shared MEMORY + MEMORY_CC_B · Langston MEMORY | REQUIRED | **absent** — Step 10 |
| RUNNING_ISSUES.md | judged | **present** — #1136, #648, #1079 annotated |
| DELETED_COMPONENTS_LOG.md | judged | **present** — +25 (A-11 removals; archives under `1-system-manual/_archive/deleted-code/`) |
| ACTIVE_PATH_FLOW.md | judged | **present** — promotion hop rewritten (+17) |
| PHASE7_SYSTEM_LIFECYCLE_AND_INFRASTRUCTURE.md | judged | **present** — one section |
| docs/schema_reference_v1_5_1.md | judged | **present** — +5 (two columns, one drop) |
| CHANGES_AND_FIXES.md | judged | **N/A** — no new risk-registry entry; #1136 carries the record |
| DEPLOY_WINDOWS row (P12) · ANALYST amend on B-PRICE-SIDE-BY-JOB (P13) | plan items | **absent by plan** — deploy turn (after B-ENTRY-GATE closes) |

## WHAT THE COMMIT CONTAINS, MAPPED TO THE PLAN

| plan row | file | what |
|---|---|---|
| P1 claim without delete | `server/core/rtb/ready_to_buy_service.ts` | `promoteSignal` holds the row in `claimedRows` (set synchronously before the first await) and deletes nothing except a stale plan (P11). Refresh (:943, :1012) and `expireSignal` (:1701) skip a held row. |
| P2 typed outcome / finalize | same + `active-execution-engine.ts` | `finalizePromotion(rowId, verdict)` — OPENED deletes (failure retried via `pendingOpenedDeletes`); CHEAP/COSTLY charge 1/4; DISCARD/DISCARD_PARTIAL park; RESTORE_GLOBAL releases uncharged. Hold released in `finally`. |
| P3 classifier | `server/services/promotion-outcome-class.ts` (new, 119) | `PromotionVerdict`, `GUARDRAIL_CODE_VERDICT` (`satisfies Record<TradeSafetyResultCode,…>`), `STAGE_VERDICT` (`satisfies Record<OpenFailStage,…>`), `classifyOpenOutcome`. |
| P4 migration + storage | `drizzle/migrations/2026-12-04-b-rtb-promotion-retry-storm{,-rollback}.sql`, MANIFEST, `shared/schema.ts`, `server/storage.ts` | `promotion_parked_until`, `promotion_attempts`; drop dead `missed_refreshes`; 8 `rtb_promotion` rows; `incrementPromotionAttempts`, `parkRtbSignal`. |
| P5 room helper | `server/services/trade-safety.ts` | `exposureCap`, `committedExposure` (pending makers included, F4) shared by gate and Check-7. |
| P6 pre-claim gate | `active-execution-engine.ts` :6079-6266 | pass-level global gate; per-candidate stop / position / cooldown / whole-cap / size / room checks before any claim. |
| P7 counters + I3 | `rtb-metrics-service.ts`, `active-funnel-tracker.ts`, engine | outcomes counted by verdict; funnel exit list re-derived (six exits + the OPENED retry). |
| P8 C4 mismatch | engine `positionSizeVerdict` | `sizeMismatch` counter. |
| P9 `affordableNow` | `trade-safety.ts` `affordableNowFrom` :714, routes, two UI files | how many default-size tickets the room affords; null when unreadable or live. |
| P10 docs sweep | the docs in the table above | — |
| P11 tests + fence | `server/tests/unit/b-rtb-promotion-retry-storm.test.ts`, `…-affordable-now.test.ts` | 59/59 local (35 + 24); tsc 314 = baseline 314. |
| A-11 removals | `event-bus.ts`, `tcl_watchdog.ts`, `trading-bootstrap.ts` | SlotOpened event, RTBThresholdMet/FailsafeTrigger queue, `checkSignalThreshold` — archived + logged. |
| P12, P13 | — | deploy turn |

## LOAD-BEARING HUNKS (BEFORE / AFTER)

### H1 — the claim no longer deletes (`ready_to_buy_service.ts`)
BEFORE (`e940b9585~1`):
```ts
try {
  const removed = await storage.deleteRtbSignals({ mode, id: signal.id });
  if (!(removed >= 1)) { ...PROMOTION_ROW_GONE; return 'missing'; }
  performanceMonitor.recordQueueRemove(removed);
  this.signalRefreshStates.delete(this._refreshKey(mode, signal.signalId));
  this.logRtbTrace(mode, normalizedSymbol, signal.strategy, oldStatus, 'promoted', 'TCL_promotion');
  return 'deleted';
} catch (error) { ...PROMOTION_DELETE_FAILED; return 'delete_failed'; }
```
AFTER (`promoteSignal` :1755-1843, entry and exit):
```ts
if (this.claimedRows.has(signalId)) { ...CLAIMED_ELSEWHERE; return 'claimed_elsewhere'; }
this.claimedRows.set(signalId, null); // held, row not yet read: synchronous, before the first await
let held = false;
try {
  const signal = await storage.getRtbSignalById(signalId);
  if (!signal) return 'missing';
  ...  // refreshing / plan_age_unresolved / stale_plan (the ONE delete) / unpriced
  this.claimedRows.set(signal.id, { mode, signalId: signal.signalId, assetClass: signal.assetClass ?? null });
  held = true;
  return 'claimed';
} finally { if (!held) this.claimedRows.delete(signalId); }
```

### H2 — finalize (`ready_to_buy_service.ts` :1859-1906)
```ts
await this._retryPendingOpenedDeletes(rowId);
const claim = this.claimedRows.get(rowId);
try {
  if (!claim) return 'released';
  if (verdict === 'OPENED') { /* delete; >0 → 'deleted'; else pendingOpenedDeletes → 'delete_pending' */ }
  if (verdict === 'RESTORE_GLOBAL') return 'released';
  const parkMs = this._promotionSetting('park_ms', assetClass);
  if (verdict === 'DISCARD' || verdict === 'DISCARD_PARTIAL') return await this._park(rowId, parkMs, `${verdict}`);
  const count = await storage.incrementPromotionAttempts(rowId, PROMOTION_WEIGHT[verdict]);
  if (count === null) return 'missing';
  const cap = this._promotionSetting('max_promotion_attempts', assetClass);
  if (cap > 0 && count >= cap) return await this._park(rowId, parkMs, `cap ${count}/${cap}`);
  return 'charged';
} finally { this.claimedRows.delete(rowId); }
```
`_park` (:1909): `parkMs <= 0` → logs PARK_OFF, returns `'charged'`; else `parkRtbSignal(rowId, now+parkMs)`, 0 rows → `'missing'`.

### H3 — ranking skips held and parked rows, in `getRankedSignals` ONLY (C-3) (:2185-2195)
```ts
validSignals = validSignals.filter(s => {
  if (this.claimedRows.has(s.id)) return false;
  const _until = s.promotionParkedUntil ? new Date(s.promotionParkedUntil).getTime() : NaN;
  return !(Number.isFinite(_until) && _until > _nowMs);
});
```

### H4 — engine claim block (`active-execution-engine.ts` :6292-6332)
BEFORE:
```ts
const _claim = await readyToBuyService.promoteSignal(signal.id);
if (_claim !== 'deleted') { ...CLAIM_REFUSED; claimRefusedCount++; continue; }
const tradeResult = await this.executePromotedSignal(signal, admittingRun);
```
AFTER:
```ts
const _claim = await readyToBuyService.promoteSignal(signal.id);
if (_claim !== 'claimed') { const _kind = PROMOTE_REFUSAL_KIND[_claim]; ...; bump(claimRefused, _claim);
  if (_kind === 'restore_global') this.notePromotionGlobal(passGlobalCauses, restoredGlobal, _claim, '...'); continue; }
let outcome: OpenOutcome | null = null; let verdict: PromotionVerdict = 'RESTORE_CHEAP';
try { outcome = await this.executePromotedSignal(signal, admittingRun); verdict = classifyOpenOutcome(outcome); }
catch (openErr) { ...OPEN_THREW, charged RESTORE_CHEAP }
finally { try { await readyToBuyService.finalizePromotion(signal.id, verdict); } catch (finErr) { ... } }
if (outcome && outcome.opened) { promotedSymbolsThisPass.add(signal.symbol); room = room! - _notional; eventBus.emitPromotion({...}); }
```

### H5 — storage charge (`storage.ts` :5182)
```ts
const expired = sql`(${rtbSignals.promotionParkedUntil} IS NOT NULL AND ${rtbSignals.promotionParkedUntil} <= now())`;
.set({
  promotionAttempts: sql`CASE WHEN ${expired} THEN ${weight} ELSE ${rtbSignals.promotionAttempts} + ${weight} END`,
  promotionParkedUntil: sql`CASE WHEN ${expired} THEN NULL ELSE ${rtbSignals.promotionParkedUntil} END`,
})
.where(eq(rtbSignals.id, id)).returning({ attempts: rtbSignals.promotionAttempts });
```

### H6 — migration (`drizzle/migrations/2026-12-04-b-rtb-promotion-retry-storm.sql`)
`BEGIN; SET LOCAL lock_timeout '5s';` guard (refuses if tables missing, new columns present, or `missed_refreshes` already gone) → `ALTER TABLE rtb_signals ADD promotion_parked_until timestamptz, ADD promotion_attempts integer NOT NULL DEFAULT 0, DROP missed_refreshes` → 8 `module_constants` rows `rtb_promotion` × {crypto_spot, crypto_perp, xstock_spot, xstock_perp} × {`max_promotion_attempts` '20', `park_ms` '1800000'} `ON CONFLICT DO NOTHING` → `$check$` asserts 2 typed columns, the drop, and 8 positive numeric rows → `COMMIT`. Rollback file: deploy the previous sha FIRST, then run it.

## EXIT CENSUS — every way a row leaves `rtb_signals` (re-derived at the ref; `git grep` of `deleteRtbSignals(` / `deleteRtbSignalsByIds(` / `clearQueue(`, tests excluded)
| # | site | held-aware? |
|---|---|---|
| 1 | refresh duplicate pair `:950` | yes — `:943` skips a held row |
| 2 | refresh bulk `:1338` | yes — a held row returns at `:1012` and never enters `bulkDeletes` |
| 3 | `expireSignal` `:1718` (sole caller `:1987`, low confidence) | yes — skips a held row (`:1701`) and takes its own hold (`:1705`) before its first await |
| 4 | `promoteSignal` stale plan `:1799` | runs INSIDE the claimer's own hold |
| 5 | `finalizePromotion` OPENED `:1868` | runs inside the hold; failure retried at `:1938` (same row, not a new exit) |
| 6 | `clearQueue` `:2429` — callers `routes.ts:9295, :11464, :11706`, `c14-validation-service.ts:158`, `clear-routines.ts:21` | **no, by design** — a whole-mode reset; the holder's finalize then finds the row gone (`'missing'` / `'released'`) |
**PREVIOUSLY STATED (pre-audit): "now nine" exits. NOW: six exits plus the OPENED-delete retry. REASON: re-derived from the code at the ref; the pre-audit figure was not.** The funnel-tracker comment (`active-funnel-tracker.ts:121-131`) carries the same six.

## COMMENT-ONLY FIXES IN THIS COMMIT
- `promotion-outcome-class.ts:82` cited "engine :6400" for the GUARDRAIL_BLOCK return. Now names the function: the one return is `executeSimulatedTrade` (`active-execution-engine.ts:6644`), passing `code: riskCheck.code`. *(Superseded by the gate-A re-roll: Langston showed the code is never undefined — `trade-safety.ts:83` requires it on every `ok:false` — so the comment now drops the type claim and a missing code takes the missing-discriminator rule.)*
- `shared/schema.ts` said the C-4 fence was in `b-rtb-admission-newest-wins.test.ts`; it is section 2 of `b-rtb-promotion-retry-storm.test.ts`.

## JUDGEMENT CALLS — PLEASE ATTACK THESE
1. **Classifier mappings** (`promotion-outcome-class.ts`, re-rolled at gate A). **One rule for a missing discriminator: charged the CHEAP weight, never parked, never uncharged** — applied to a GUARDRAIL_BLOCK with no code, an ENTRY_GEOMETRY with no arm, and an unknown stage. Dormant LPCP-era codes are classified for totality (LPCP_* → DISCARD, both row properties; FX_CONVERSION_FAILED → GLOBAL; PORTFOLIO_RISK / INSUFFICIENT_BALANCE / MAX_EXPOSURE → CHEAP; home #518). SIZING_INVALID splits on the `unsized at execution` prefix (posture multiplier 0 → GLOBAL) vs unsized at arrival (DISCARD). FEE_UNPRICED → GLOBAL (class-scoped config, not the row; new at Step 4, now in the System Manual verdict table). TRADE_INSERT_ERROR → DISCARD_PARTIAL. FILL_ECONOMICS splits on the `entry_gate_settings_unresolved` prefix (GLOBAL) vs COSTLY.
2. **park_ms OFF** (0 / missing): `_park` returns `'charged'`, so a DISCARD leaves the row rankable. Is "OFF means no park" right, or should a DISCARD with park OFF delete?
3. **Settings fail closed to 0 = OFF** against the no-fallback rule. Mitigation: B72 warmup throws on a module with zero rows (`b72-warmup.ts:211`) and `rtb_promotion` is listed (`:196`). Residual: a PARTIAL seed (some classes missing) passes warmup and those classes run with cap and park OFF, logged once per name:class.
4. **OPEN_THREW is charged RESTORE_CHEAP.** *(Corrected at gate A.)* A throw AFTER a position exists does not reach it: `_openedTradeId` (`active-execution-engine.ts:7411`, set `:7914`) makes the catch at `:7980-7984` return `{opened:true, tradeId}`, so the row takes the OPENED/delete path. OPEN_THREW fires only with no trade created; the 19F active-symbol guard is the second line, not the only one.
5. **`room` is reduced by the planned `_notional`, not the fill.**
6. **An expired park resets the attempts count** to the new weight (H5) — the count restarts at park expiry.
7. **A throw inside finalize's park or charge**: the hold is released (`finally`) and the row stays rankable and uncharged. `_retryPendingOpenedDeletes` is un-try'd but catches per row, so a storage error cannot escape it; it drops the pending entry after any non-throwing delete, including `removed = 0` (row already gone).
8. **Cooldown read throw** is recorded as a global cause and ends the pass (`break`), not just the candidate.
9. **Claim key**: the engine passes `signal.id`; `getRtbSignalById` reads by id, so the param id and the held key are the same value.
10. **clearQueue is not hold-aware** (exit 6) — deliberate; tell me if a reset during an in-flight open needs more than "finalize finds it gone".
11. **P1 "DISCARD → delete"** in the pre-audit's §0-7 is superseded by the §8.3 PARK design; the build follows §8.3.
12. **Rollback order** (rollback file header): deploy the previous sha FIRST, then the SQL — this batch's ranker filters on the park column and its boot refuses an empty `rtb_promotion`, so SQL-first breaks the ranker and the next restart. The previous sha has no reader or writer of `missed_refreshes` (none since A3.R8); the column is restored with default 0 only so the table matches that sha's declared schema. Dropping the two columns frees every live park at once.
13. **The `affordableNow` UI** sits only on the paper open-trades tab and the portfolio metrics strip — not the main Dashboard or AI pages (off-limits).

## VERIFICATION IN THE CLONE
`npx vitest run` on the two new files: 59/59 pass (35 in `b-rtb-promotion-retry-storm.test.ts`, 24 in `…-affordable-now.test.ts`). **PREVIOUSLY STATED: 31/31 on the two files. NOW: 59/59. REASON: 31 was the retry-storm file alone; the gate-A fences added 4.** `node scripts/check-tsc-baseline.mjs`: 314 = 314. Full-suite failures are environmental only (no local DB for integration tests, missing jsdom, repo-scan tests timing out under full-suite load; each passes alone). CI 4/4 is Step 5.

## GATE A RE-ROLL — Langston CHANGES NEEDED (Discord `1578266927946535014`)
| ruling item | change |
|---|---|
| **BLOCKER-1** SIZING_INVALID collapsed §5's split | `SIZING_INVALID`: reason starts `unsized at execution` (engine `:6884`, posture multiplier 0) → RESTORE_GLOBAL; otherwise (unsized at arrival, `:8327`) → DISCARD. Prefix exported as `UNSIZED_AT_EXECUTION_PREFIX`. |
| **CHANGES-2** three missing-discriminator defaults disagreed | One rule in the classifier header; GUARDRAIL_BLOCK no code → CHEAP (was GLOBAL), ENTRY_GEOMETRY no arm → CHEAP (was COSTLY), unknown stage → CHEAP. False type claim removed. |
| **CHANGES-3** reason-string splits unfenced | `OTHER_GLOBAL_REASONS`, `LEVEL_REBASE_REASON_PREFIX` + `LEVEL_REBASE_ROW_REASONS`, `ENTRY_GATE_SETTINGS_UNRESOLVED_PREFIX`, `UNSIZED_AT_EXECUTION_PREFIX` exported; the fence reads each producer's source (engine, `level-rebase.ts`) and fails if a literal no longer appears there. Mutation-proved: renaming each producer literal turns the fence red. `invalid_inputs` spanning a fill cause is noted in the code comment, not split (Langston: flag only). |
| **CHANGES-4** FEE_UNPRICED unruled; SIM said GLOBAL stops the pass | Kept the code's behaviour (continue: one class's config fault does not halt another's rows). `SYSTEM_IMPACT_MAP.md` §4.3 and `SYSTEM_MANUAL.md` §17 verdict table now say the pass continues, list the global causes (dry run, stopping, kill switch, unsized at execution, `FEE_UNPRICED`, `entry_gate_settings_unresolved`), and state that only the pre-claim state read or an in-loop cooldown read stops the pass. COSTLY rationale in the header now names the venue validate as the boundary. |
| **LPCP** COSTLY would be inherited by #518 | LPCP_LOW_PRICE / LPCP_MIN_NOTIONAL → DISCARD. |
| **JC4** change list overstated the residual | Judgement call 4 above corrected. |
| found while editing | `SYSTEM_MANUAL.md` named the cap setting `rtb_promotion.attempt_cap`; the real key (seeded by the migration, read by `_promotionSetting`) is `rtb_promotion.max_promotion_attempts`. Fixed. |

## GATE B RE-ROLL — Langston CHANGES NEEDED (ruling read at `2b113afa3`)
Line numbers below are the service (`server/core/rtb/ready_to_buy_service.ts`) at this commit unless named.

| ruling item | change |
|---|---|
| **B-1(a)** owed delete still rankable | `getRankedSignals` (`:2405`) now hides rows that are claimed, owe a delete (`pendingDeletes`) or are memory-parked (`memoryParks`), on top of the DB park it already honoured. |
| **B-1(b)** restart drops the owed delete | A thrown OPENED delete also DB-parks the row (`_park`, `:2088`) when `park_ms` is set, so the refusal survives a restart and a re-issue (C-4). |
| **B-1(c)** retry deletes a row under a new hold | `_retryPendingDeletes` (`:2154`) skips any row in `claimedRows` (`:2156`), and runs first in `finalizePromotion` (`:1966`). |
| **B-1(d)** retry eats a re-issued incarnation | `deleteRtbSignals` (`storage.ts:5117`, interface `:851`) takes a `queuedAt` filter; every pending entry stores the row's `queuedAt` and the retry deletes only that incarnation. Outcome split per your trigger note: zero rows removed → `missing` (already gone); a THROWN delete → `delete_pending` (owed). |
| **B-2(i)** unreadable setting read as OFF | A setting read that THROWS refuses the promotion (`promotion_setting_unresolved`, global cause, row stays queued uncharged; logged `SETTING_UNRESOLVED` `:1929`). A MISSING or non-positive value is still 0 = OFF. `parkUnclaimed` refuses the same way (`unresolved`, `:2108`). |
| **B-2(ii)** park OFF / cap hit leaves the storm | With `park_ms` OFF there is no park to stop the loop, so DISCARD, DISCARD_PARTIAL and a cap hit DELETE the row (incarnation-scoped) and return `deleted_park_off` — pre-batch behaviour, no row left. A thrown delete on that path is owed like the OPENED case. |
| **B-2(iii)** a throw from increment/park loses the verdict | A throw from the charge (`_faultPark`) or the park write (`_disposeRow`, `parkUnclaimed`) parks the row in memory (`memoryParks`, `parked_memory`) for `park_ms`, hidden from the ranker and refused by `promoteSignal`, logged at error level and lost on restart. With `park_ms` OFF a charge throw disposes the row instead (delete, `deleted_park_off`). |
| **B-2(iv)** OFF branch shares the ON token | The OFF disposals have their own outcome token (`deleted_park_off`, log tag `DELETED_PARK_OFF`) in `FinalizeOutcome` and `ParkUnclaimedOutcome`; the engine logs the returned token on its `FINALIZE` / `PRE_CLAIM_PARK` lines (`active-execution-engine.ts:6213`, `:6321`). |
| **JC6** park enforced only by the ranker | `promoteSignal` (`:1819`) refuses a row that owes a delete (`opened_pending_delete` when the owed delete is an OPENED one, `:1847`) or is parked in memory or in the DB (`parked`), so the park is a property of the row, not of one caller's read. |
| **JC9** | One variable, `rowId`, through claim → finalize → park. |
| **JC10** ask | `clearQueue` (`:2668`) logs every claimed row it overlaps before dropping that mode's claim state. |
| **JC11** | No code change. Pre-audit A-3 DISCARD bullet and P1 row now say PARK for `park_ms`, delete only with park OFF (`deleted_park_off`) — the superseded text is struck through, not removed. |
| **point 8** dedup could delete the parked twin | The refresh dedup (`:970`-`:1016`) now keeps the copy with a live park (DB or memory) or the higher attempt count, and deletes the other — so a twin can no longer restart at attempts=0 unparked. |
| found while editing | `finalizePromotion` returned through the full verdict path when the claim was absent or `null` (a refresh-owned or cleared row). It now returns `released` at once and touches nothing. |
| **Gate D minor** (`rtb_promotion.attempt_cap`) | Already fixed in `048f2b988`; no `attempt_cap` remains at origin. |
| gate A follow-ups | The `promotion-outcome-class.ts` changes from gate A (DUP_POSITION CHEAP note, `UNSIZED_AT_EXECUTION_PREFIX` doc, `classifyOpenOutcome` default `RESTORE_CHEAP`) ride in this commit. |

**Docs touched:** the pre-audit (JC11), `SYSTEM_MANUAL.md` §19.2 (OPENED and DISCARD rows, the budget paragraph, the claimed paragraph), `SYSTEM_IMPACT_MAP.md` (S32 row now names `pendingDeletes` + `memoryParks` with writers, readers and the restart residual; the §4.3 bullet).

**Residuals — stated, not fixed:**
1. After a restart, an undeleted OPENED row is covered only by the DB park written at the failure plus the engine's duplicate-position refusal. With `park_ms` OFF **and** a DB fault, only the in-process `pendingDeletes` entry protected it, and a restart loses that (logged at error level when it is written).
2. `queuedAt` equality assumes millisecond-precision writers on both sides (the column and the stored entry come from the same row read).
3. An upsert that lands during a hold changes `queuedAt`, so the owed delete then removes 0 rows (`missing`) and the re-issued row stays — the same outcome as pre-batch, where the re-issue also survived.

**Verification in the clone:** `b-rtb-promotion-retry-storm.test.ts` 62/62; the 37 RTB-related test files 457/457; `node scripts/check-tsc-baseline.mjs` 314 = 314. **PREVIOUSLY STATED: 35 in the retry-storm file. NOW: 62. REASON: the gate A and gate B fences.** CI 4/4 is Step 5.

## GATE C — the engine pre-claim gate and the room math (P5, P6, P8, P9)
All line numbers are at `f60c57fcf`. E = `server/services/active-execution-engine.ts`, T = `server/services/trade-safety.ts`. The gate asks the same guardrail predicates the open asks (shared functions, not copies) **before** the claim, so a signal the portfolio cannot take is never claimed, charged or churned. The open still runs the full `checkGuardrailRisk` set as the backstop.

### P5 — the room helpers (T)
| helper | line | contract |
|---|---|---|
| `assetPositionConflict(positions, symbol)` | T:198 | normalised symbol match; also the body of `checkMaxPositionsPerAsset` (T:182), so gate and guardrail cannot drift |
| `evaluateCooldown(min, lastClosedAtMs, nowMs)` | T:211 | null/undefined/0 minutes = no cooldown; null last close = ok. `checkSymbolCooldown` (T:236) now calls it |
| `positionSizeVerdict(moneyHeld, maxPct, value, preComputed?)` | T:362 | `wouldBlock = pct > maxPct`, plus `maxPositionValue` and `portfolioMismatchDetected` (estimated portfolio differs from money held by more than 5%) — the Check 5 math moved here unchanged |
| `exposureCap(moneyHeld, pctRaw)` | ~T:666 | unreadable or ≤ 0 → `ok:false`, `GUARDRAIL_READ_FAIL` (tag P19-B8.8); else cap = moneyHeld × pct / 100 |
| `committedExposure(positions)` | ~T:684 | Σ quantity × (entryPrice ?? avgPrice); any unreadable value refuses (tag B-BALANCE-SESSION-PAIRING) — never a zero |
| `affordableNowFrom(...)` / `affordableNowForecast(mode, settings)` | ~T:714 | P9 below |

`checkMaxTotalExposure` (Check 8, ~T:778–795) now composes `exposureCap` + `getActivePositions` + `committedExposure`; its fail-closed catch is unchanged (B-GUARDRAIL-FAIL-CLOSED). Order in `checkGuardrailRisk` (T:853) unchanged: kill → stop-loss → per-asset → cooldown → position size → LPCP → total exposure → correlation.

### P6 — the pass-level gate (E:6079–6133), state read ONCE per pass
Kill switch → money held (`modeSettings.portfolioValue`, built from `getMoneyHeld` at E:7942–7960, the same basis as Check 8) → `maxPositionPercent` → `exposureCap` (E:6105) + `getActivePositions` (E:6106) + `committedExposure` (E:6107) → room = cap − committed (E:6119) → `getGuardrailsV2` cooldown minutes (null kept as null). **Any unreadable value or a throw is a global cause** (`kill_switch` / `money_held_unavailable` / `guardrail_read`): `notePromotionGlobal` + `settlePromotionGlobalStreaks` (E:6128–6129), `PRE_CLAIM_GATE` warn, summary, return — before any claim, so nothing is charged (pre-audit F6).

### P6 — the per-candidate gate (E:6198–6266)
Runs after the existing in-pass same-symbol guard (`promotedSymbolsThisPass`, E:6144/:6155, #508). Notional = the signal's own if finite and positive, else `bufferedTradeNotional(moneyHeld, pct, maxPct)` (E:6208).
| # | check | outcome | why that outcome |
|---|---|---|---|
| 1 | `checkStopLossRequired` fails | **PARK** (`_park`, `parkUnclaimed`), counted `discarded.PRE_CLAIM_<code>` | the row itself is malformed; waiting changes nothing |
| 2 | `assetPositionConflict` | **DEFER** `position_limit` | the position may close |
| 3 | cooldown still running | **DEFER** `cooldown`; a cooldown read that THROWS → global `guardrail_read` and **break** (E:6239) | the cooldown ends; an unreadable state is engine-wide |
| 4 | notional > whole exposure cap | **PARK** `whole_exposure_cap` | §8.2 Q-A: no amount of waiting fits it |
| 5 | `positionSizeVerdict.wouldBlock` | **DEFER** `max_position`; `sizeMismatch++` on a mismatch (E:6255) | §8.2 Q-A: a small-pot refusal can clear as money held grows |
| 6 | notional > room | **BREAK** — `BUDGET_EXHAUSTED`, `budgetExhausted++` (E:6261) | F1: a lower-ranked row must not jump the queue |

A park that throws logs at error level and the row stays queued, unclaimed (E:6215). On a successful open the room is reduced by the notional (E:6332), so the next candidate in the same pass sees the smaller room.

### P8 — `sizeMismatch` (E:6065, summary E:6071)
Count only: how many candidates this pass hit `portfolioMismatchDetected`. It changes no decision (C-4).

### P9 — `affordableNow` (T ~:714; routes.ts:11905–11906, :12532–12533; two UI readers)
`floor(max(0, room) / ticket) + open count`; **null — rendered "unavailable", never 0 — when any input is unreadable, the ticket is not positive, the ticket function throws, or the mode is live** (live money held is null). The forecast reads the same `getActivePositions` the guardrail reads, so a pending maker row reduces it (§12 F4, pre-audit :556). Fenced in `b-rtb-promotion-retry-storm-affordable-now.test.ts` (arithmetic, unreadables, F4, and a source fence on the forecast body).

### Judgement calls — please rule on each
- **(a) Whole-cap park runs BEFORE the position-size defer**, although the comment says the order follows `checkGuardrailRisk` (where size, check 5, precedes exposure, check 8). Deliberate: a row over the whole cap is also over max position, so in guardrail order it would defer every pass and never park (§8.2). The comment should say "except whole-cap, which is hoisted ahead of size so it can park" — I will fold that wording if you agree.
- **(b) A small-pot `max_position` row defers every pass.** Uncharged, but one log line per pass while money held stays put. If the row carries its own notional, nothing changes until money held grows. Proposal: keep (it is the §8.2 split you ruled), the log is the cost.
- **(c) Room exhausted BREAKS rather than continuing**, per F1, even though a lower-ranked row with a smaller signal-carried notional might fit. Selection, not frequency.
- **(d) A cooldown read that throws becomes a global `guardrail_read` and breaks the pass.** Rows not yet walked stay uncharged; rows already promoted this pass stand.
- **(e) Cooldown class:** a null class gives `getLastClosedAtForSymbol` the stricter any-class match, the same as the guardrail.
- **(f) LPCP and correlation are NOT hoisted** (pre-audit §145–146): LPCP is dormant and returns ok unconditionally (home #518); correlation fired 0 times and stays post-claim as RESTORE-CHEAP.
- **(g) Money-held timing:** read once per pass from the same source as Check 8; a change between the pass read and the open is caught by the open's own Check 8 (RESTORE-CHEAP).
- **(h) `sizeMismatch` is count-only** (P8).
- **(i) Room includes pending maker rows** (F4) — the same read as Check 8, so the gate is never looser than the guardrail.
- **(j) `affordableNow` is a forecast**, null in live mode and on any unreadable input.

**Verification in the clone at `f60c57fcf`:** `b-rtb-promotion-retry-storm.test.ts` + `b-rtb-promotion-retry-storm-affordable-now.test.ts` 86/86; `node scripts/check-tsc-baseline.mjs` 314 = 314. CI 4/4 is Step 5.

## GATE B FOLDS — Langston PROCEED at `f60c57fcf` (msg `1578298577032192052`), folded in this commit

1. **Dedup survivor (point 8).** The refresh dedup no longer keeps the first copy it sees: `server/core/rtb/rtb-dedup-survivor.ts` (new, pure) chooses held > live park > more attempts > first seen. Fenced by test section 10, both arrival orders.
2. **Zero-row dedup delete.** When the dedup delete removes 0 rows the copy was not deleted, so `duplicateCount` and `recordQueueRemove(1)` are no longer bumped for it. `_dropState` stays in the `finally` on your ruling.
3. **`queued_at` constraint (fence, test section 11).** Every `rtb_signals` insert must state `queued_at`: a repo walk asserts the only insert site is `server/storage.ts`, its upsert carries `queuedAt: new Date()`, there is exactly one `storage.upsertRtbSignal(` caller, and its builder sets `queuedAt: now`.
4. **Recorded interaction:** the survivor can now be the OLDER plan of a pair; `queuedAt` is also the stale-plan limit's input (B-ENTRY-GATE P11), harmless while that limit is unseeded, live the moment a value is seeded. Stated in the module header.
5. **RESTORE_GLOBAL is class-scoped, not engine-wide (your A-1 follow-through).** The `promotion-outcome-class.ts` header now says every row of its scope is refused alike — the whole engine, or one asset class — and names the bound as the 20-pass streak alert, not the row budget. Ten comment/log/alert-text sites changed from "engine-wide" to "class- or engine-wide" / "class-wide", including the streak alert's title and body. **Two kept as engine-wide because they are:** the portfolio-state read in the engine (one read for the whole mode) and `OTHER_GLOBAL_REASONS` in the outcome class (engine not running, kill switch, no system context).
6. **Streak key for OTHER.** An `OTHER` outcome carries no `code`, so all three `OTHER_GLOBAL_REASONS` collapsed to one cause; the key is now `OTHER:<reason>`. Bounded: only those three reasons classify as RESTORE_GLOBAL. System Manual and System Impact Map key wording updated to match.

**Verification in the clone:** `b-rtb-promotion-retry-storm.test.ts` 70/70; `node scripts/check-tsc-baseline.mjs` 314 = 314.

## GATE C RE-ROLL — Langston CHANGES NEEDED (msg `1578298916867284993`, read at `a4b61b473`), folded in this commit

Both items fixed in `server/services/active-execution-engine.ts`; every other gate C point stood at PROCEED.

1. **C-1 — the slot-count halt now feeds the streak.** The derived slot count (`floor(100 / max_position_percent_pct)`) is read from the same setting the pre-claim gate's `maxPositionPercent` arm reads, so on that setting's commonest fault the pass stopped at the slot read and never reached the gate — the §8.5 streak and its 20-pass alert were blind to it. The read is now one block: a throw, a non-finite value or a value `<= 0` sets `slotReadFail`, and the halt runs
   ```ts
   this.notePromotionGlobal(slotCauses, slotRestoredGlobal, 'guardrail_read', slotReadFail);
   this.settlePromotionGlobalStreaks(slotCauses);
   console.log(`[8.8.4-C.14.B][PROMOTION_SUMMARY] mode=..., promoted=0, ... (stopped at the slot-count read, before the queue was read)`);
   return;
   ```
   before `getRankedSignals(`. The streak comment names it as the one earlier exit that counts, and the alert body now reads *"every promotion pass that reached the guardrail read was refused"*.
2. **C-2 — the pre-claim park follows its outcome.** `_park` returns `'disposed' | 'stop' | 'not_disposed'`:
   - `'unresolved'` (park_ms unreadable — a class-wide setting fault) notes `promotion_setting_unresolved`, the same RESTORE_GLOBAL cause the claim path raises (gate B-2(i)), and both call sites `break`;
   - `'claimed_elsewhere'`, `'missing'` and a throw count under a new `preClaimNotDisposed` bucket (printed in the pass summary), never as `discarded`;
   - `discarded` is bumped only on `'disposed'`.
   Both sites: `const _o = await _park(...); if (_o === 'stop') break; if (_o === 'disposed') bump(discarded, ...); continue;`. `ParkUnclaimedOutcome` is now imported from the queue, not restated.
   ⚠️ **Recorded asymmetry, on your ruling:** on a `restore_global` refusal the claim path `continue`s, the park path `break`s. The break is right for the park: `'unresolved'` is a setting every later row hits alike.
3. **(a) order comment corrected.** The whole-exposure-cap PARK runs before the max-position DEFER, and the comment now says why with both modes' numbers: paper max position 5.00% < whole cap 100.00%; **live max position 30.00% > whole cap 25.00%**, so unhoisted a live over-cap row passes the size check, hits the room `break` every pass and head-of-line-blocks the queue. It also corrects "never deleted" to "deleted where park_ms is OFF for its class (gate B-2(ii))".
4. **Flag 1 (AJ19) — recorded, not changed.** A comment above `if (_size.wouldBlock)` names the divergence: `checkPositionSizeCap` returns ok on a MAX_POSITION block while the AJ19 diagnostic is in dry-run mode; this gate DEFERs regardless. Latent: the dry-run flag defaults false and lives only in memory.
5. **Flag 2 (live-mode money-held paging) — recorded for Phase 21.** No Phase-21 record file exists to append to (filename search); it is carried here as a residual and gets a `RUNNING_ISSUES` entry at Step 10, homed to the live-mode work.
6. **(c) — this batch changes SELECTION, not only frequency.** Today a failed open `continue`s to the next candidate; after this batch a pre-claim PARK removes the row from contention for park_ms and a DEFER leaves it in place uncharged, so which signal opens in a pass can differ from today, not just how often a refused one is retried. Stated here so the Step 7 read compares picks, not only attempt counts.

**Tests (section 12 of `b-rtb-promotion-retry-storm.test.ts`, 3 new):** the C-1 halt fence (note, settle and summary before the return; the read inside the try; the halt before `getRankedSignals(`; a positive control on the slice length); the C-2 park fence (exactly 2 call sites of the stop/break/disposed form, no unconditional `bump(discarded` after `_park`); an exact-members fence on `ParkUnclaimedOutcome` (7 members).
**Verification in the clone:** 73/73 in this file plus 24/24 in the affordable-now file; `node scripts/check-tsc-baseline.mjs` 314 = 314. **Mutation check:** removing the settle from the C-1 halt, or reverting one park site to the old form, fails 2 of the 3 new tests; restored after.
