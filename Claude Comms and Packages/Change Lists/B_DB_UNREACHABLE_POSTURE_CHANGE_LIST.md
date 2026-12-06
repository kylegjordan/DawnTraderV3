# B-DB-UNREACHABLE-POSTURE (#1260) — Step 4 change list

**READY AT:** `30e65eec2` (code + the §13.6 fence test), on `origin/migration/aws-supabase` once pushed (the push follows CI 4/4 on `b3fcbdd72`). Every `path:line` below is quoted at `30e65eec2` unless a fold block names its own ref. **r2:** Gate A and Gate B folds at the commit after `e78590131` (see the fold blocks).

| # | field | value |
|---|---|---|
| i | **DECLARED CHANGE-CLASS** | `architecture` (scope header, line 3) |
| ii | **DOC SET** | SCOPE — present, `Claude Comms and Packages/Scope Files/B_DB_UNREACHABLE_POSTURE_SCOPE.md` · PRE_AUDIT — present, `Claude Comms and Packages/Scope Files/B_DB_UNREACHABLE_POSTURE_PRE_AUDIT.md` · OPTIONS PAPER — present · COMPLETION_REPORT — absent (Step 11) · BATCH_CATALOG, PHASE_HISTORY, SYSTEM_IMPACT_MAP, SYSTEM_MANUAL — REQUIRED for `architecture`, absent until Step 10 · PHASE_19_PLAN / SPRINT_TO_LIVE_PLAN row / memory files / Langston MEMORY — Step 10 |
| iii | **STEP-2 REFERENCE** | pre-audit PROCEED `1578822047759474800` at `850630209`; C1-C5 folded `3a05968ee`; r4 `0bcb29d90`; r5 `4df037fb4`; r6 `783b8e144` |

**How to read this:** four gates, one Discord post each (your 15-minute ceiling per invocation). Gate A = PL-0, PL-1, PL-5 (detect the outage, refuse new opens on stale settings, wait at boot). Gate B = PL-7 (no double book). Gate C = PL-2/PL-3/PL-4 (watch held positions through the outage, hold hits, book them once on recovery). Gate D = PL-6 (the process backstop and loop guards). Each gate ends with the flags I want attacked.

## Change set (seven commits: `387038894`, `906b922de`, `63590ceb1`, `089e5b1b2`, `665ce0673`, `b3fcbdd72`, `30e65eec2`)

| file | kind | lines | piece |
|---|---|---|---|
| `server/db-outage.ts` | NEW | +84 | PL-0 |
| `server/services/settings-staleness-gate.ts` | NEW | +59 | PL-1 |
| `server/services/execution/position-close-latch.ts` | NEW | +198 | PL-7 layer 2 |
| `server/startup/db-boot-wait.ts` | NEW | +194 −47 | PL-5 (+PL-0 predicate swap) |
| `server/unhandled-rejection-backstop.ts` | NEW | +106 | PL-6 |
| `server/services/active-execution-engine.ts` | MODIFIED | +705 −105 | PL-7, PL-1, PL-2/3/4, PL-6 |
| `server/services/active-engine-service.ts` | MODIFIED | +37 −4 | PL-7, PL-5, PL-0 |
| `server/services/tec-evaluator.ts` | MODIFIED | +107 −1 | PL-3 (`evaluateTECExit` byte-unchanged) |
| `server/index.ts` | MODIFIED | +42 −10 | PL-5, PL-6 |
| `server/storage.ts` | MODIFIED | +16 −4 | PL-7 |
| `server/services/module-constants-service.ts` | MODIFIED | +21 −2 | PL-1 |
| `server/services/promotion-outcome-class.ts` | MODIFIED | +2 | PL-1 |
| `server/services/rtb-metrics-service.ts` | MODIFIED | +1 | PL-1 |
| `server/services/system-alerts.ts` | MODIFIED | +1 −1 | PL-5 |
| `server/startup/invariants.ts` | MODIFIED | +1 −1 | PL-5 |
| `shared/schema.ts` | MODIFIED | +6 −1 | PL-2 (exit-arm enum) |
| `drizzle/migrations/2026-12-05-b-db-unreachable-posture-settings-max-age.sql` (+ rollback, MANIFEST) | NEW | +50 / +35 / +1 | PL-1 seed `active_execution.settings_max_age_ms` = 360000 |
| tests: `b-db-unreachable-posture-pl0-outage-predicate` +92 · `-pl1-settings-stale` +197 · `-pl2-pl4-pl6` +367 −1 (incl. the §13.6 fence) · `-pl3-tec-outage` +246 · `-pl5-boot-wait` +164 −43 · `-pl7-latch` +188 · `-pl7` +131 · fixture fields in `b-class-leg-fill-mode-engine` +2, `b-entry-consumption-freshness-engine` +7, `b-xstock-bid-trigger-reland-inc2-chain` +5 | NEW / MODIFIED | | |

Local: the seven new suites pass; check-tsc-baseline 314 = 314. Full-suite residue is environmental and identical with my changes stashed (10 suites need a reachable database; `b-disk-file-tiering-amendment1` fails the same on a clean tree; `watchdog-alert-queue` times out under load and passes alone). CI of record: the run containing `b3fcbdd72` (cited per job at Step 5).

---

## GATE A — PL-0 outage predicate · PL-1 settings-age gate · PL-5 boot wait

### PL-0 `server/db-outage.ts` (NEW) — the ONE outage predicate
```ts
export const DB_OUTAGE_PROBE_FRESH_MS = 15_000;
const OUTAGE_CLASSES = new Set<DbErrorClass>(['refused', 'connect_timeout', 'terminated', 'acquire_timeout']);
const NEVER_OUTAGE_CLASSES = new Set<DbErrorClass>(['authentication', 'tls']);
const TRANSIENT_NETWORK_CODES = new Set(['ECONNREFUSED', 'ETIMEDOUT', 'EHOSTUNREACH', 'ENETUNREACH', 'EAI_AGAIN', 'ECONNRESET']);
const isNeverOutageCode = (c: string): boolean => c === '28P01' || c === '28000' || c.startsWith('ERR_TLS_') || c.startsWith('ERR_SSL_') || /CERT|SSL/.test(c);

export function isDbConnectionClassError(err: unknown): boolean {          // :60
  const { cls } = classifyDbError(err);
  if (NEVER_OUTAGE_CLASSES.has(cls)) return false;
  const codes = collectCodes(err);                                         // walks .cause and AggregateError.errors, cycle-safe
  if (codes.some(isNeverOutageCode)) return false;
  if (OUTAGE_CLASSES.has(cls)) return true;
  return codes.some((c) => TRANSIENT_NETWORK_CODES.has(c));
}
export function probeReportsOutage(now: number, probe: ProbeResult | null): boolean {   // :70
  if (probe === null || probe.ok) return false;
  const age = now - probe.at;
  return age >= 0 && age <= DB_OUTAGE_PROBE_FRESH_MS;
}
export function isDbOutage(err: unknown, now: number = Date.now()): boolean {          // :82
  return isDbConnectionClassError(err) || dbOutageActive(now);
}
```
- An auth or TLS failure is NEVER an outage (a wrong password must not look like a network blip and be retried into a Supabase ban). `ENOTFOUND` is deliberately not transient.
- **Stated limit:** the probe arm exists only after the health monitor starts, and not at all with `ENGINE_HEALTH_MONITOR_ENABLED=false`; a null probe is never an outage.

### PL-1 `server/services/settings-staleness-gate.ts` (NEW) + three engine sites
```ts
export function settingsStaleRefusal(ageMs, maxAgeMs, ceilingError?): string | null {
  if (maxAgeMs === null || !Number.isFinite(maxAgeMs) || maxAgeMs <= 0) return `no new position opened: the settings-age ceiling … could not be read …`;
  if (ageMs === null) return 'no new position opened: no settings are cached yet, so their age is unknown';
  if (ageMs > maxAgeMs) return `no new position opened: settings older than the ceiling — … last refreshed ${…} s ago, ceiling ${…} s …`;
  return null;
}
export function readSettingsStaleRefusal(now = Date.now()): string | null {
  // literal 'active_execution' so the prefetch sweep guard sees it; PL-1 suite fails if it diverges from SETTINGS_MAX_AGE_MODULE
  maxAgeMs = getCachedNumberRequired('active_execution', SETTINGS_MAX_AGE_CONSTANT, GLOBAL_KEY);   // no code default
  return settingsStaleRefusal(getOldestSettingsAgeMs(now), maxAgeMs, ceilingError);
}
```
Engine sites: `active-execution-engine.ts:1536` (continuous promotion pauses), `:6727-6729` (`globalCause = 'settings_stale'`), `:7321-7325` (open path):
```ts
    const _settingsStale = readSettingsStaleRefusal();
    if (_settingsStale !== null) {
      console.error(`[B-DB-UNREACHABLE-POSTURE][OPEN][SETTINGS_STALE:${this.mode}] ${signal.symbol} strategy=${signal.strategy} — ${_settingsStale}`);
      rtbMetricsService.recordOpenFailed(signal.symbol, signal.strategy, 'SETTINGS_STALE', _settingsStale);
      return { opened: false, stage: 'SETTINGS_STALE', reason: _settingsStale };
    }
```
`promotion-outcome-class.ts:124` maps `SETTINGS_STALE` → `RESTORE_GLOBAL`; `rtb-metrics-service.ts:54` adds the reason. Wording follows C3 (pre-audit §13.10): it says *settings older than the ceiling*, never *the database is down*. Exits are untouched by this gate.

### PL-5 `server/startup/db-boot-wait.ts` — boot waits instead of exiting
`BOOT_WAIT_INITIAL_MS` 2000 → doubling to `BOOT_WAIT_MAX_MS` 30000; critical `health_check` alert `db-boot-wait` after `BOOT_WAIT_ALERT_AFTER_MS` 60000, self-resolving on success. Only `isDbConnectionClassError` errors retry; anything else rethrows. Call sites in `server/index.ts`: `:66` `waitForDatabase('xStock universe load')`, `:306` settings warm-up (B72), `:621` paper-engine resume, `:960` single-tenant check.

**Gate A — attack these:**
1. **The literal-module choice** in `readSettingsStaleRefusal` (sweep guard) versus the constant — is the divergence test enough?
2. ~~**`settings_stale` → `RESTORE_GLOBAL`:** after 20 consecutive refused passes the existing RESTORE_GLOBAL path raises its alert.~~ **WITHDRAWN — the premise was false (Langston, Gate A, `1578993487024758906`).** At `30e65eec2` the continuous loop returns at `:1536` before it ever reaches `checkRtbPromotion` (`:1573`), so its streak alert cannot count a settings-stale pass from there. The only other site, `:6727`, sits inside `checkRtbPromotion`, whose other callers (`TCL_ACTIVATED` `:1470`, `TRADE_CLOSED` `:1496`, the rerun `:7050`) are event-fed and go quiet in the same outage, so it is near-unreachable. **Folded instead (§13 disposition 1): the loop raises its own alert** — see *Gate A fold (r2)* below.
3. **The gate mock in the freshness test** (`b-entry-consumption-freshness-engine` +7): the gate is mocked to `null` so that suite keeps testing freshness; the gate itself is covered by the PL-1 suite.
4. **Resume rethrow — a behaviour change, not a no-op.** Before, `resumeActiveEngines` swallowed EVERY error (`"Don't throw"`, `active-engine-service.ts:1795`). Now a connection-class error is rethrown ONLY while the paper manager has not started (`paperStarted`, `:1656`/`:1728`; rethrow `:1790-1792`), so `withBootRetry` at `index.ts:621` waits and re-runs the check. Every other error, and any error after the start, is still swallowed as before. Confirm the reads and writes above the start are safe to repeat (I claim they are: a failed start is stopped and cleared first).
5. **Cron registrations are NOT wrapped in `withBootRetry` — a deliberate deviation from the pre-audit (`63590ceb1`).** `cronOccurrenceRunner` stops a lane for the life of the process when its preparation loses the database (`#691`, by design), so an in-process retry can never succeed; the boot wait in front is what keeps a boot outage from reaching them. **Residual:** a drop after the probe answers and before a cron prepares — the xStock universe cron crashes (PM2 restart, the boot waits again); the others log and stay unarmed until the next restart (pre-existing handling). Rule whether that residual is acceptable or needs its own row (a new row needs Kyle).
6. **The pre-audit's `:699/:703/:707` calls are NOT wrapped** (`seedEthicalPrinciples`, `syncAllUsers`, `initializePortfolioState`; now `index.ts:720`, `:724`, `:728` at `30e65eec2`). They sit after the PL-5 wait, so a boot outage never reaches them; a drop between the probe and them still throws uncaught, and PM2 restarts into the wait (pre-audit item-4 row). Rule whether to wrap. **`CircuitBreaker` ×2** (`circuit-breaker.ts:25`, `resilience.ts:179`): PL-0 uses neither as its predicate; the duplication is flagged, not changed (pre-audit PL-0 r4).

### Gate A fold (r2) — at the commit that follows `e78590131`
- **PL-1 pause alert (the SEND BACK).** `settings-staleness-gate.ts` adds `PromotionPauseAlertTracker`: the loop calls `onStale(reason)` on every refused pass and `onFresh()` on every pass in the ceiling (`active-execution-engine.ts:1568-1577` at the fold). After **15 min** paused (`PROMOTION_PAUSE_ALERT_MS`, fixed and deliberately NOT a multiple of the ceiling, because the ceiling row being unreadable is itself one of the feeders) it raises ONE file-queue alert, `breakage`/`warning`, dedupe key `promotion-paused-settings-stale:<mode>`; the first pass back resolves every open row with that key (`resolveAlertsByDedupeKey`, actor `active-promotion-loop`, evidence `#1260`, transport `engine`). The first in-ceiling pass of each process also clears a row an earlier process left open. The file queue is used because it works with the database down. The alert body says the pause is keyed on settings AGE, not proof of an outage, and names the three feeders: the database reachability alerts, a wedged per-module refresh, a missing ceiling row. New canonical machine actor `active-promotion-loop` in `ALERT_ACTORS`. Tests: `b-db-unreachable-posture-pl1-pause-alert.test.ts` (11; the wiring fence fails when the `onFresh` call is removed — mutation run).
- **PL-0 doc limits** (`db-outage.ts` header): (a) the 15 s probe window is coupled to the pool's 10 s `connectionTimeoutMillis` (`db.ts:100`) — raise that past 15 s and a failing probe can land outside the window, silencing the probe arm; (b) a database that accepts connections and then answers nothing is NOT an outage — it surfaces as `statement_timeout` 25 s / `query_timeout` 30 s (`db.ts:81-82`), and `query_timeout` is deliberately not an outage class.
- **PL-5 doc note** (`db-boot-wait.ts` header): all four wait sites run before `server.listen` (`index.ts:1071`), so a boot that waits a long time is paged by the out-of-process liveness watchdog's HTTP check (`staging-liveness-watchdog.mjs:268`, ~10 min debounce) as well as by `db-boot-wait`; that also covers a step stuck on `acquire_timeout`.
- **Flag 6 → pre-audit item 4:** the flapping-database boundary is now written there (each crash inside PM2's `min_uptime` counts toward its restart limit).

---

## GATE B — PL-7: no double book

### Primary guard — `server/storage.ts:3376-3387`
```ts
  async updateClosedTrade(mode, id, updates): Promise<ClosedTrade | undefined> {
    // ⛔ PL-7 — THE PRIMARY GUARD AGAINST A DOUBLE BOOK … the first writer books, every later writer matches no row and gets `undefined`.
    const [result] = await db.update(closedTradesTable)
      .set(updates)
      .where(and(eq(closedTradesTable.id, id), eq(closedTradesTable.mode, mode), isNull(closedTradesTable.closedAt)))
      .returning();
    return result;
  }
```
Callers (census at Step 2, re-read at `30e65eec2`; **corrected r2** — r1 quoted the `850630209` line numbers under a header claiming `30e65eec2`, Langston Gate B): `active-engine-service.ts:575` path 11 → `'already_closed'`, logs `PATH11_ALREADY_BOOKED`; `active-execution-engine.ts:2446` entry stamp (open row; its existing NOROW warning handles `undefined`); `:2795` never-filled path → `NEVER_FILLED_ALREADY_BOOKED`; `:6201` the crypto close. Exactly four production callers; `createClosedTrade` has one production caller (`aee:8198`, the open-time insert). Paper xStock has its own transactional guard (`closePaperXstockTrade`) and never comes through here.

### Layer 2 — `server/services/execution/position-close-latch.ts` (NEW)
Per-position close latch + per-mode shared/exclusive gate with writer preference. `withPositionClose(mode, positionId, fn)` (`:158`), `withModeShared` (`:148`), `withModeExclusive(mode, fn, waitMs = RESET_GATE_WAIT_MS 30_000)` (`:177`, throws `CloseGateTimeoutError`). Sites: `active-engine-service.ts:430-431` (path 11, with/without a position); `active-execution-engine.ts:2734`; `:5376` — `closePosition` wraps `_closePositionBody` via the prototype:
```ts
    return withPositionClose(this.mode, args[0], () => ActiveExecutionEngine.prototype._closePositionBody.apply(this, args));
```
`storage.ts:5231` — the hard reset waits for in-flight closes:
```ts
      const result = await withModeExclusive(mode, () => db.transaction((tx) => resetActiveEngineTables(tx, mode, paperResetPermit)));
```

**Gate B — attack these:**
1. **A persist throw now emits NO learning.** The crypto close now emits learning and archive only after a successful write (mirroring the guarded xStock arm). Before, learning fired BEFORE the write, so a write that threw had already taught the system from a close that never booked (`387038894` message). Behaviour change, deliberate, flagged.
2. **The latch is not re-entrant:** a close that calls back into `closePosition` for the same id would deadlock. I found no such path; prove me wrong.
3. **The reset gate covers the database step, and that is all that is left after it** (corrected r2, Langston): `active-session-reset.ts:164-176` runs `manager.stop()`, `resetSessionState()` and `clearGlobalActiveEngineManager(mode)` BEFORE the database step at `:283`; after it there is only a redundant second clear and a non-blocking audit. So a `CloseGateTimeoutError` leaves exactly the state the latch docstring claims.
4. **Unlatched paths — corrected r2 (r1 was wrong on two of three, Langston):** `_dropUnfilledMaker` IS latched (`:2733-2735`), and `dropPendingMakerOnFlatten` reaches the latch through it (code comment `:2731`). The operation queue (`activeOperationQueue`, which serialises start/stop/reset jobs) versus the mode gate: **NOT RE-READ** at this gate. `NOT_WARM_GRACE_MS` and the X1b residual are unchanged.
5. **Open item (Langston, carried, not a block): there is no timeout on the shared/position side.** A close that hangs without rejecting holds its position latch and the mode gate's shared side indefinitely, so EVERY later hard reset of that mode is refused, not once; the only signal is `inFlight` inside the refusal message. PL-2 covers the motivating case (during an outage the engine holds hits instead of closing). Recorded as an open item for the completion report.
6. **L-9 re-entry fence widened (r2, Langston flag 2 ask):** it now checks `_closePositionBody`, `_dropUnfilledMakerBody` and `closeStaleRecordAtReferenceBody` for any call into a latched entry point or the mode gate. Same position = deadlock; a nested SHARED acquisition for a different position would not deadlock but would make a concurrent hard reset wait out its 30 s and refuse. Mutation run: a planted `withModeShared(` in the close body fails the fence.

---

## GATE C — PL-2/PL-3/PL-4: watch held positions through an outage, hold hits, book once on recovery

### PL-2 the cycle — `active-execution-engine.ts:2860-2919`
```ts
  private _outageFallbackPositions(readErr: unknown) {
    if (!isDbOutage(readErr)) throw readErr;                       // any other error still throws
    if (this.lastGoodPositions === null) { console.error(`… open positions not checked this cycle …`); return null; }
    return this.lastGoodPositions;
  }
  private async _outageCycleTransition(openPositions, positionsReadFailed) {
    const outage = positionsReadFailed || dbOutageActive();
    this.outageCycle = outage;
    if (!positionsReadFailed) this.lastGoodPositions = openPositions.filter((p) => p.state !== 'pending');
    if (outage) { if (this.outageSince === null) { this.outageSince = Date.now(); …; this._writeOutagePositionsFile(); } }
    else if (this.outageHits.size > 0) {
      const booked = await this._bookOutageHits();
      if (booked.size > 0) openPositions = openPositions.filter((p) => !booked.has(p.id));
    }
    if (!outage && this.outageHits.size === 0 && this.outageSince !== null) { …OFF…; this.outageSince = null; this._writeOutagePositionsFile(); }
    return openPositions;
  }
```
In `checkOpenPositions`, both absence-based cleanups now run only on a good read (a last-good copy cannot prove an absence).

### PL-2/PL-3 the outage arm — `active-execution-engine.ts:4657-4720` (returns before every database write)
```ts
      if (outageCtx !== null) {
        const od = evaluateTECExitDuringOutage({ …, stopPrice: stopLoss ?? -Infinity, targetPrice: takeProfit ?? Infinity,
          currentPrice, triggerPrice: exitTrigger.price, holdDurationMs: 0, maxHoldMs: Infinity, … });
        if (od.noDecisionReason) { await this._recordPriceSkip(position, 'outage_no_real_price', od.noDecisionReason); return null; }
        if (od.priceLevelChecksDeferred || !od.shouldExit || this.outageHits.has(position.id)) return null;   // first hit wins
        const exitCondition = isTarget ? 'target_hit'
          : od.outage.stopSource === 'tec_state' && existingTecStatePE?.targetLatched === true ? 'trailing_stop_hit' : 'stop_hit';
        const book = positionAssetClass === 'crypto_spot' ? krakenWebSocketAdapter.getBookForFill(…) : null;
        const hit: OutageHit = { …, price: exitTrigger.price, mark: currentPrice, priceSource, producer, observedAtMs,
          snapshot: book ? { bids: book.bids.slice(0, 10), asks: book.asks.slice(0, 10), ageMs: book.ageMs } : null, … };
        this.outageHits.set(position.id, hit);
        this._writeOutagePositionsFile();
        return null;
      }
```
The `getActiveOpenPositions` concurrency read moved to after this arm, so it never runs during an outage.

### PL-3 `tec-evaluator.ts:605` `evaluateTECExitDuringOutage` (NEW; `evaluateTECExit` byte-unchanged)
Stop = live TEC state (`getTrailingState`) when finite and > 0, else the position row; target = null once `targetLatched`. Guards in order: `no_usable_mark`, `no_transactable_side`, then `isDiscontinuityActive` → `priceLevelChecksDeferred`. `triggerPrice <= stopUsed` → `stop_hit`; `>= targetUsed` → `target_hit`. Reads no settings, touches no database, never advances TEC state. Long-only comparison, same as the existing evaluator (`:369`).

### PL-2/PL-4 recovery booking — `active-execution-engine.ts:5273-5328`
Re-reads each held position: gone → discard the hit; else `closePosition(hit.price, …, { outageCapture: hit, exitProvenance: { decisionPrice: hit.price, producer, source, observedAtMs, tickCadenceMs: null, bookMid: snapshot mid or null, bookAgeMs: snapshot age or null, tickerBid/Ask: null } })`; re-read after; still open ⇒ stays held. An outage-class error breaks the pass. Fill arm (`~:5709`): `outageCapture` with a walked warm book ⇒ `'walk'`; otherwise `'outage_capture_unwarm'` with `_learnExcluded = true`; book-state-at-fill skipped for outage captures (`:5592`).

### PL-4 the copy — `_writeOutagePositionsFile` (`:5248`) / `_recoverOutagePositionsFileAtBoot` (`:5338`, called `:1776`)
`~/.dawntrader-cache/open-positions-outage-<mode>.json`, tmp-write + rename; removed when no hit is held and no outage cycle (no outage = no file). At boot: held hits loaded and booked against a fresh read; a refused copy (empty producer, bad `observedAtMs`, wrong mode) is moved aside to `.refused-<ts>`, never deleted or guessed at.

### §13.6 fence — `30e65eec2` (r5 obligation)
```ts
  expect(familyJoinsStandingRecord('quiet_market', 'closed', now)).toBe(true);                                  // positive control
  expect(familyJoinsStandingRecord(reasonFamilyOf('outage_no_real_price'), 'closed', now)).toBe(false);
  expect(joinsStandingRecord(familiesOf({ equity_tick_missing: 5 }), 'closed', now)).toBe(true);
  expect(joinsStandingRecord(familiesOf({ equity_tick_missing: 5, outage_no_real_price: 1 }), 'closed', now)).toBe(false);
```

**Gate C — attack these:**
1. **An xStock hit has no book snapshot, so it always books as `outage_capture_unwarm`** (captured trigger price worsened by the penalty, learning-excluded). Correct by the KD-198(2) rule as I read it; confirm.
2. **Outage provenance:** `tickCadenceMs` null; `bookMid`/`bookAgeMs` from the captured snapshot (null on xStock). The B-EXIT-PROVENANCE OBJ-5 fence (every `this.closePosition(` carries `exitProvenance`) passes.
3. **Boot does not watch from the copy** — with the database down at boot nothing is watched until the first good read (stated residual; PL-5 means boot waits anyway).
4. **`_recordPriceSkip` during an outage:** it only touches in-memory streaks and, on escalation, the staging alert file — no database write. Check the escalation's settings read is a cached read.
5. **The helper extraction** (`_outageFallbackPositions` / `_outageCycleTransition`) exists to keep the P-7g 4000-char window and the 8a-P4b `try {` fence green; and **the skip moved inside the try** — confirm no behaviour change for a good read.
6. **`halt_resume_gap` on the outage path:** the outage evaluator consults the detector directly (`tec-evaluator.ts:636`) and a deferral books nothing that tick. Crypto gets no verdict (detector returns inactive for non-xStock). For an xStock the detector has not seen recently (arm (a) has no consult before the outage), the first outage call is `cold_start` (one tick) or, with a gap over 300 s and the move threshold met, `halt_resume_gap`, cleared by a confirming tick or the 5-minute hard ceiling (System Manual, price-discontinuity table). So an outage hit on such a position can be held back by up to five minutes. Pre-audit PL-3 r4 flagged this for Step 4; I left it as designed.

---

## GATE D — PL-6: the process backstop and loop guards

### `server/unhandled-rejection-backstop.ts` (NEW), installed at `server/index.ts:285` before boot
```ts
export function createUnhandledRejectionHandler(deps: BackstopDeps) {
  const handle = async (reason: unknown): Promise<void> => {
    …; deps.log(`[CRIT][UNHANDLED] unhandled promise rejection #${state.count} (process kept running): ${text}`);
    if (state.lastAlertAtMs !== null && now - state.lastAlertAtMs < UNHANDLED_REJECTION_ALERT_MIN_INTERVAL_MS) return;   // 60 s throttle
    state.lastAlertAtMs = now;
    try { await deps.addAlert({ severity: 'critical', …, dedupe_key: 'unhandled-rejection', … }); }
    catch (err) { deps.log(`… could not be written: …`); }                                                         // never throws
  };
}
process.on('unhandledRejection', (reason) => { void handle(reason); });       // category 'breakage'
```
Loop guards: `active-execution-engine.ts:1466` `tclActivatedHandler`, `:1479` `tradeClosedHandler`, `:1526` `continuousPromotionInterval`, `:1786` `monitoringInterval` — each body in try/catch with a loud log. `index.ts`: the memory-lifecycle import gains `.catch`; the lazy-load/adaptive-profiler `setTimeout` body is wrapped.

**Gate D — attack these:**
1. ⚠️ **BEHAVIOUR CHANGE: the process no longer exits on an unhandled rejection** (Node default). `uncaughtException` is NOT handled and still exits. Is "keep running + critical alert" right for every rejection, or should some still end the process?
2. **The initial `await this.monitoringCycle()` is not wrapped** — a throw there still fails the start, as before.
3. **TCL watchdog double start (pre-audit §13.9, disposition 4 — review at Step 4):** pre-existing, not caused by this batch. The watchdog has two boot starters (the engine start, `active-execution-engine.ts:1721` via the resume at `index.ts:614`, and `server/startup/trading-bootstrap.ts:65`), and a second `start()` resets activation state and the failsafe clock (`tcl_watchdog.ts:79-92`); today that moves the failsafe clock later by the seconds between the two. Already named in `RTB_REFRESH_AUDIT_2026-07-18.md:22`. Say whether it is homed; a new row needs Kyle's agreement. Unchanged here.

---

## Residuals stated (not claimed fixed)
- Probe arm absent before the health monitor starts / when it is disabled (PL-0).
- Boot does not watch positions from the outage copy (PL-4).
- Latch not re-entrant; reset gate covers the database step only; `_dropUnfilledMaker`, `dropPendingMakerOnFlatten`, the operation queue rely on the primary guard alone (PL-7).
- `uncaughtException` still ends the process (PL-6).
