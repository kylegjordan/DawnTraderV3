# B-XSTOCK-ATR-RECORD — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture · owner: CC-C (ANALYST Claude) · plan: `SPRINT_TO_LIVE_PLAN.md` row 196a · decisions KD-165, KD-169 · scope: `B_XSTOCK_ATR_RECORD_SCOPE.md` r2 (Langston PROCEED `1578346663989223495`) · status: STEP 2 of 11
facts cited at: `origin/migration/aws-supabase` = `e939087a3` (no change under `server/` since the scope's `ffb9b61c2` re-read); staging reads 2026-12-04 via `dt-sql` (queries q25–q28 in §12).

**One Langston gate this round:** the 30-minute freshness bound for the at-exit ATR (§7.3). Everything else is presented for his normal Step-2 read.

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | `atr_at_exit` filled on **0 of 3,494** (scope r1), then **0 of 3,497** (r2), 14 d | **0 of 3,498** (q28, 14 d) **and 0 of 8,730 all time** | rolling 14-day window; the all-time read is added so the zero is not a window artefact. Every unfilled row is SQL `NULL` — **0 zeros, 0 positive** |
| 2 | crypto carries ATR on **74 / 74** (scope r1, used as the trailing-path control) | **12 / 74** closed + **3 / 3** open carry the key the TEC reads (`atr_at_open`) | r1 measured `metadata.atr`; the engine reads `atr_at_open` (`active-execution-engine.ts:4254`). Withdrawn in r2, restated here so the change is at the top |
| 3 | objective 4(iii) xStock at-exit source = **`signal_eval_provenance.ind_atr`** | **the MCE's last computed context for the symbol** (`market-context-engine.ts`), fresh ≤ 30 min, with a recorded source; `ind_atr` becomes the spot-check instrument | the exit writers run in-process and already sit next to the MCE cache; a DB read per exit is a new query on a hot path, and the MCE value is the same `indicators.atr` the stored evaluation copies (`eval-cycle.ts:425`, `:627-629`). Crypto uses the same source, which also answers the scope's §4 gap (crypto `ind_atr` 28 of 94,907) |
| 4 | objective 7: "0 additional rejections" over **11,162** rows | over the **4,112** rows that matched an ATR proxy (of 11,162) | the replay can only test rows it had an ATR for (Langston C-3) |
| 5 | "No open `RUNNING_ISSUES` entry duplicates this" (scope §5) | **#972** (OPEN, owner CC-B) — *"xSTOCK ATR READS EMPTY ON BOTH SIDES OF THE OPEN/CLOSE BOUNDARY"* (`RUNNING_ISSUES.md:1206-1219`) | missed by the scope's ledger check; it is the same defect from the reader's side. Disposition §3 |
| 6 | the `rtb_signals` persist → rehydrate round trip: `NOT RE-READ` | **verified** — `storage.ts:4996` `upsertRtbSignal` writes `metadata` whole (`:5030`), the read back is a whole-row select (`:5112`); q25: crypto rtb rows carry `atr` 6 / 6, xStock 0 / 102 | the hop keeps whatever key it is handed; xStock is empty because the stamp hands it nothing (§5 hop 2) |
| 7 | archiver path `server/services/exit-decision-archiver.ts:21-41` | **`server/services/data-archive/exit-decision-archiver.ts:21-42`** | wrong folder in the scope (Langston C-1) |
| 8 | xStock shadow baseline 4,319 (mine) vs 4,318 (Langston) | unchanged — both are 7-day rolling reads minutes apart | not a delta; listed so the two figures are not read as a conflict |

---

## 1. The six sources — which I read

| # | source | read | what it gave |
|---|---|---|---|
| 1 | code at the ref | ✅ | every `path:line` below, read at `e939087a3` |
| 2 | runtime + DB | ✅ | q25 (RTB round trip), q26 (live TEC config), q27 (MCE warmth proxy), q28 (exit archive by writer × class); no log read needed beyond the `ATR_FLOOR` baseline already in scope objective 5 |
| 3 | System Impact Map | ✅ | `:279` (orchestrator B8.5l), `:143` (engine at-open stamps + divergence), `:782` (`atr_at_open` consumer "via sizingContext"), `:2394` (stale B8.5k carry note) |
| 4 | System Manual | ✅ | `:422` (sizingContext re-stamp), `:5286`, `:5676`, `:12329-12330` (TEC branch text), `:13295`+ (B-NEW-42b discontinuity) |
| 5 | batch reports + ledger | ✅ | `#972`, `#556`, `#581`, `#602`; P19-B8.5e/k/l, P19-B6.5b, P19-B8.5f OBJ-3 |
| 6 | `bridge/canonical/` | ✅ | **no coverage** of `atr_at_open`, `atr_at_exit` or the TEC floor — itself a finding: the at-open ATR snapshot postdates the governance change (B65.2, 2026-04-23) |

**Governance gap (flagged, rule 9.1):** neither the System Impact Map nor the System Manual records (a) that `atr_at_exit` exists and is never written, (b) that the TEC floor's REACH is decided by whether the trade carries an ATR, or (c) that the RTB stamp reads only `sizingContext`. Step 10 writes all three (§10).

---

## 2. Provenance read (original intent)

- `0fcd19b14` (2026-04-23, B65.2) created the at-open snapshot and the engine's `?? 0`. Intent: each trade carries its own ATR for the break-even lock and trailing.
- `44196761c` (2026-07-22, P19-B8.5e) ruled the zero a governed floor (P19-B6.5b), outcome 2 — a scope call, left open.
- `43616e4a0` → `4dc65b8f2` → `adf1002b1` (2026-07-25..27, B8.5k/l, `#581`): carry restored, rolled back for a shared-value leak, restored by re-stamping `sizingContext.atr` per pattern symbol — crypto only; xStock's value lives on `marketContext`.
- P19-B8.5f OBJ-2/3: the RTB contract deliberately does not require ATR (`ready_to_buy_service.ts:203-206`) — unchanged by this batch.
- **The archiver column** `atr_at_exit` (`exit-decision-archiver.ts:40`, `:87`, `:123`): `history.mjs` on the archiver file — its introducing batch declared the column as part of the fixed archive shape; no writer was ever wired. Neither writer passes `atrAtExit` today (read at `active-execution-engine.ts:5363` and `vts-runner.ts:3373`). Outcome 1 for the record (a declared field never written), and KD-165 names it.
- KD-165 (2026-12-03) answers the open scope call: carry it, at open and at exit.

---

## 3. Ledger search (§9.5(b-ii))

Searched `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, completion reports for `atr_at_open`, `atrAtOpen`, `atr_at_exit`, `ATR_FLOOR`, `sizingContext.atr`, `marketContext`.

| entry | state | relation | disposition |
|---|---|---|---|
| **#972** | OPEN, CC-B | same defect from the reader side (empty at open and close) | **closed by this batch at Step 10, coordinated with CC-B** (disposition 1 — folded); CC-B is told at dispatch, not asked to do work |
| #556 | CLOSED | the July carry restore | cross-reference only |
| #581 | resolved (B8.5l) | the shared-`sizingContext.atr` boundary | this batch writes no `sizingContext` field — boundary kept |
| #581 fence (≥ 2 distinct ATRs across symbols) | not run for xStock | becomes runnable once xStock carries ATR | **named, out of scope**: it is #581's own check; this batch's objective 1 spot-check is per symbol |
| #602 | open | ATR key drift (`atr` vs `atr_at_open` vs `atrAtOpen`) | sibling; this batch keeps the existing keys and adds none to the trade record |

No Kyle-approved decision is reported here as a defect: the floor (B6.5b) and the narrow RTB contract (B8.5f) both stand; KD-165 is Kyle's own answer to the scope call they left.

---

## 4. Entry points FIRST (repo-wide, tests excluded)

Every scheduler or start that reaches the code this batch touches:

| # | entry point | reaches | evidence |
|---|---|---|---|
| E1 | the xStock eval cycle (scanner → `eval-cycle.ts`) | the orchestrator stamp `:1725` via `active-dispatch.ts:294` | `server/index.ts:1017` `xstockSpotScanner.start()` |
| E2 | the crypto evaluate loop (FX5 scanner → orchestrator) | the same stamp, crypto values | `server/startup/fx5-scanner-bootstrap.ts:26` |
| E3 | the RTB refresh service | rtb persist/rehydrate, promotion → engine open (`:7777`), shadow writer `:2607` | `server/index.ts:488` `rtbRefreshService.start()` |
| E4 | the engine's exit monitor (central clock) | TEC call `:4355`, exit archive `:5363` | `server/index.ts:472` / `server/startup/trading-bootstrap.ts:39` `centralClock.start()` |
| E5 | the VTS runner exit loop | TEC calls `:4041`, `:4850`; exit archive `:3373` | VTS runner start in `server/index.ts` (central clock subscriber) |
| E6 | the MCE refresh | the only production cache writer `market-context-engine.ts:1472-1474` | MCE compute for FX5 survivors and xStock survivors (comment `~:1052-1060`) |
| E7 | the archive bootstrap | registers the archiver's batch writer | `server/startup/data-archive-bootstrap.ts:31` `ensureExitDecisionArchiverRegistered` |

**Two writers of the exit archive** (E4 and E5) — **mutual exclusion:** they write different populations (engine = paper/active trades; runner = VTS + RTB shadow trades), keyed by their own `source` value (`'active-execution-engine'` / `vts-runner`); q28 shows no row carries both. No shared state between them besides the batch writer's queue, which is append-only.

**Census aid output** (`census.mjs --path server/services/data-archive/exit-decision-archiver.ts`): reach shown only via `vts-runner.ts:3347` (dynamic import); the engine's own dynamic import at `active-execution-engine.ts:5338` exists at the ref and is not in the aid's output — **the aid shows one reach path, not all; I enumerated both writers by hand** (`git grep archiveExitDecision`, two call sites). Its cannot-see lines, quoted: *type-aware uses (--path runs no language-server search) · string-keyed access · shell/Python/systemd read for entry-point lines only · import() / require() with a computed path · routes reached by HTTP string · host-only systemd and cron; PM2 dist mapped by assumption · entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register.* **Plus, not stated by the aid:** files outside the TypeScript programs (`scripts/`) — grepped by hand: `scripts/` hits on `exit_decision_archive` are analysis readers; no INSERT in `scripts/` or `server/scripts/`. The `getCachedContext` census was done by hand (below).

---

## 5. Per-hop component census (writes · reads · mutates · DELETES · schedules)

**Hop 1 — the ATR at the xStock eval cycle.** Written: `mceContext.indicators.atr` (MCE compute). Read: `eval-cycle.ts:1438` (dispatch input), `:627-629` (stored evaluation via `:425` spread). Mutated: none. Deleted: n/a (per-cycle object). Exactly one producer (MCE `indicators` built at `market-context-engine.ts:1429`).

**Hop 2 — the orchestrator stamp → RTB queue.** Written: `signal-orchestrator.ts:1725` `atr: sizingContext.atr` (**the defect**); siblings already correct: `:1445` and the reach gate (`marketContext?.atr ?? sizingContext.atr`). `sizingContext.atr` writers: `:2647`, `:3050`, both crypto-only. Persisted: `storage.ts:4996`/`:5030`; read back `:5112` (whole row). **DELETED:** rows are served and deleted (transient queue; MEMORY: inserts = deletes) — deletion removes the row, not the key, and promotion reads before delete. q25 verifies the round trip on crypto 6 / 6.

**Hop 3 — RTB readers of the stamped ATR.** `ready_to_buy_service.ts:2279` (geometry floor, objective 7), `:2475`, `:2607` (shadow writer → `vts_open_trades.context.atrAtOpen`). All read `meta.atr ?? meta.atrAtOpen`; none writes it back.

**Hop 4 — engine open seam.** Written: `active-execution-engine.ts:7777` `atr_at_open: (signal as any)?.metadata?.atr ?? 0` (**the fabricated zero**). Copied: `storage.ts:3563` (maker no-fill → closed row, a copy). Read: `:4254` (TEC input, absent → 0), `:7863` (divergence evaluator, `?? 0`), and `:7514` reads the MCE cache at open (B67.2.1, unrelated field).

**Hop 5 — the TEC.** `tec-evaluator.ts:277` `evaluateTECExit`; branch on `input.useTrailing && input.atr > 0`; every caller passes `useTrailing: true` (`active-execution-engine.ts:4355`, `vts-runner.ts:4041`, `:4850`). §6 is the proof.

**Hop 6 — VTS runner.** Shadow trades: `vts-runner.ts:1154` `atrAtOpen: input.atrAtOpen ?? 0`; TEC inputs `:4032`, `:4841` `atr: trade.atrAtOpen ?? 0`; VTS-own trades stamp at `:2643` (positive today). Other readers: `vts-service.ts:1147-1150` (B73.1 replay: when `atrAtOpen ≤ 0` uses the proxy `|TP − entry| / 1.5` — **stated consumer change: xStock shadow rows stop using the proxy and use the real ATR**), `exit-strategy-replay-service.ts:211`, `:333`, `:355` (replay; same switch from proxy to real value).

**Hop 7 — exit archive.** Writers: engine `:5363` (snapshot has neither `atrAtOpen` nor `atrAtExit`), runner `:3373` (snapshot `atrAtOpen` at `:3444`). Column `atr_at_exit` (`exit-decision-archiver.ts:40`, input `:87`, mapped `:123` `input.atrAtExit ?? null`). Batch writer `archive-batch-writer.ts:135` enqueue; `:175-176` undefined/null → SQL `NULL` (no coalesce to 0). Table: no default, nullable, no trigger (q28 metadata read). DELETES: monthly partition retention only. **Exactly two writers** (enumerated by grep and confirmed by q28 `source` values).

**Hop 8 — the MCE cache (new reader).** `private cache: Map` at `market-context-engine.ts:191`, key `assetSymbolKey(assetClass, symbol)` (`:1243`). **Writers: exactly one production writer**, `:1472-1474` (`expiresAt: now + cacheTTLMs`); `:1872` is a test seed. **DELETES: only `stop()` `:322` and `_clearCacheForTests` `:1860`** — no per-entry eviction, so an expired entry stays readable until stop/restart. Readers today: `getCachedContext` `:1044-1050` (returns null past `expiresAt`), `getAllContexts` `:1668` (filters expired), plus callers listed in §4's hand census (`regime-inputs.ts:99`, `signal-orchestrator.ts:1076/1179/1818/2076`, `active-execution-engine.ts:7514`, `vts-runner.ts:2841`, `amr-context-bonus-shadow.ts:99`). `context.timestamp: now` at `:1458` is the as-of. **The new getter is read-only and ignores the TTL, using `context.timestamp` as the as-of** — it never changes what the existing readers see.

### Deletion-time state-write census (the `?? 0` removed at `:7777`)
State written: `active_open_positions.metadata.atr_at_open` (then copied to `closed_trades` at close and by `storage.ts:3563`). Surviving readers: `active-execution-engine.ts:4254` (falsy → 0 → floor, so an absent value still reaches the floor exactly as a 0 does today), `:7863` (`metadata?.atr ?? 0`, reads `atr` not `atr_at_open` — unaffected), `storage.ts:3563` (copies whatever is there, including absent). Analysis readers in `scripts/` read the key as nullable. **No reader depends on the value being the number 0.**

### The eight blind-spot lines
1. **Two value lists agreeing** — the source set `mce_context | mce_context_stale | mce_no_context` is defined once (new union type) and the objective-4 SQL reads the same three literals; compared by hand in the test.
2. **Literal list copies** — none created; the archiver's column list (`:21-42`) already holds `atr_at_exit`.
3. **Properties and fields** — `atr`, `atrAtOpen`, `atr_at_open`, `atrAtExit`, `atr_at_exit`, `atrAtExitSource`, `atrAtExitAsOf`: each traced by hand (hops 2–7), not by the symbol census.
4. **Sibling producers** — two exit-archive writers, both changed; two TEC callers in the runner (`:4041`, `:4850`) plus the engine's (`:4355`), all `useTrailing: true`.
5. **Site meaning** — `atr_at_exit` means the symbol's ATR as of the exit cycle (scope 4(i)), not the at-open value; NULL means "no fresh source", never zero.
6. **Error paths** — the MCE getter returning null → `mce_no_context`; stale → `mce_context_stale` with as-of kept; batch-writer failure path unchanged.
7. **Library behaviour** — drizzle/postgres `sql\`NULL\`` vs `DEFAULT`: `archive-batch-writer.ts:175-176` maps undefined to NULL for this column (not in `defaultOnUndefined`).
8. **`scripts/`** — grepped by hand: readers only, no writers.

---

## 6. The TEC exit-neutral proof (objective 5) — at `e939087a3`, live config q26

**Live config (q26, `module_constants`):** break-even OFF, `trailing_active` OFF, `trailing_vts` OFF, moonbag list `[]`, `target_lock_r` 1.5 (unused: no trailing).

**Order inside `evaluateTECExit` (`tec-evaluator.ts:277`):** stale / no usable mark (`:284`) → timeout valve → 2b no transactable side (`:343`) → **floor `:365-386`** (only when `!useTrailing || !(atr > 0)`; checks stop first at `input.stopPrice`, then target at `input.targetPrice`; `ATR_FLOOR` warns at `:369`, `:378`) → **state machine `:392`**.

**State machine with KD-36 settings:** discontinuity detector hoisted at `:403`; moonbag gates (unreachable, empty list); `tecUpdatePosition` (`trailing-exit-controller.ts:1002`) with `currentPrice = triggerPrice`; `target_hit_no_trailing` exits as `target_hit` at `input.targetPrice` once `isTargetLockTriggered` (`analysis-utils.ts:392`, plain `currentPrice >= targetPrice`, no 1.5R latch) fires; else `tecShouldClose` (`:1604`) → `stop_hit` at `input.stopPrice` (break-even and trailing gated off, `:1136`). **So the stop and target exit at the same prices and reasons as the floor.**

**The differences, all stated (none moves a stop or target level):**
- (a) a discontinuity tick (halt/split/ex-dividend, B-NEW-42b) defers BOTH the stop check and the target lock for that tick (`:543` `priceLevelChecksDeferred`);
- (b) the weekend freeze (`trailing-exit-controller.ts:1037-1066`) returns early with checks deferred and no state; with no state yet the stop is deferred too; with state the stop is checked against the cached stop. In practice 2b (`:343`) usually refuses first on a closed market;
- (c) triggers use the controller's cached stop/target while booking uses `input.stopPrice`/`input.targetPrice` — they diverge only if a level changes after the state is created, or on import (`importStates :1686`);
- (d) TEC state and its persistence now exist for xStock positions (cleared on close, `active-execution-engine.ts:5768-5771`);
- (e) the `ATR_FLOOR` warnings stop for xStock;
- (f) break-even, trailing and moonbag remain unreachable (KD-36);
- (g) if the engine fails to book a target exit, the next tick arms a trailing stop (`trailing_stop_hit` at `currentPrice`) — the same as crypto today;
- (h) a deferred tick holds the engine's refusal tally (`:4366` releases only when `!decision.priceLevelChecksDeferred`).
- **Dissolved:** stop-vs-target ordering on the same tick (long positions have stop < target; one tick cannot cross both).

`REVIEWER: claim-only · "what other states of the world are consistent with 'exit-neutral under KD-36'" · 7 hits: 1 dissolved (long stop<target), 2+3 folded into (c), 4 consistent, 5→new (g), 6→(b) amended, 7→new (h) · re-derived y (at e939087a3)`

---

## 7. The at-exit ATR design (objective 4)

### 7.1 Baseline (q28, 14 d, `exit_decision_archive`)
| writer | class | rows | `atr_at_exit` null |
|---|---|---|---|
| engine | crypto | 65 | 65 |
| engine | xStock | 219 | 219 |
| vts-runner | crypto | 522 | 522 |
| vts-runner | xStock | 2,692 | 2,692 |
Total 3,498, all NULL (0 zero, 0 positive); all time 8,730, 0 non-null. Column: no default, nullable, no trigger.

`REVIEWER: claim-only · "what other states are consistent with 'never written by any writer'" · hit: a 0-vs-NULL oddity, writers outside server/shared unread · re-derived y` — the zeros seen earlier were `state_snapshot.atrAtOpen`, a different field; q28 is all NULL; the batch writer maps undefined → NULL; `scripts/` has no writer.

### 7.2 Source
A new read-only MCE method `getLastContextAtr(symbol, assetClass): { atr: number; asOf: number } | null` returning `context.indicators.atr` and `context.timestamp` from the cache entry, **ignoring `expiresAt`** (safe because no entry is ever evicted before stop — §5 hop 8). At each exit writer:
- `atr > 0` and `now − asOf ≤ 30 min` → `atr_at_exit = atr`, `atrAtExitSource = 'mce_context'`, `atrAtExitAsOf = asOf`;
- older → `atr_at_exit = NULL`, `'mce_context_stale'`, `atrAtExitAsOf` kept;
- no entry → `NULL`, `'mce_no_context'`.
Both writers also stamp `atrAtOpen` (the engine gains it).

### 7.3 ★ THE ONE GATE — the 30-minute bound
**Measured warmth (q27, 7 d, proxy = the symbol's last scan in `pair_scan_archive` before the exit):**
| writer | n | warm ≤ 60 s | warm ≤ 30 min |
|---|---|---|---|
| crypto engine | 17 | 9 | 15 |
| crypto vts-runner | 227 | 101 | 145 |
| xStock engine | 103 | 34 | 101 |
| xStock vts-runner | 1,684 | 471 | 1,543 |

**⚠️ The proxy's limit, stated:** a scan row is a proxy for an MCE compute, not the compute. The MCE computes only for FX5 and xStock scan survivors; the scanner deliberately excludes pairs already queued or traded (`market-scanner.ts:773`), and the RTB refresh computes on its own pure path with no cache write. So an open position's last MCE context can be older than its last scan. The bound plus the two non-fill sources make that visible instead of hiding it.

**Why 30 min:** at 60 s (the cache TTL) the fill would be ~27–44 % on xStock; at 30 min ~92–98 % on xStock, ~64–88 % on crypto — and ATR on the scan timeframe moves slowly over 30 min, so the value is still "the ATR as of the exit" in any calibration sense. Anything older is recorded as stale with its age rather than silently written. **Ask: rule PROCEED on 30 min, or name a different bound.**

### 7.4 Why not `ind_atr`
A DB read on every exit tick adds a query to a hot path and still has no crypto coverage (28 of 94,907); it stays the spot-check instrument for objective 4 (xStock).

---

## 8. Objectives 6 and 7, and the deploy window

- **Objective 6** (friction divergence): xStock gains the volatility term at `active-execution-engine.ts:7863` → `friction-divergence-evaluator.ts:134-138`. Expected effect at today's gap (paper ≈ $824 vs live ≈ $820, 0.5 %): the volatility term widens the tolerance band, so a re-anchor becomes less likely, not more. `#692` named, not changed.
- **Objective 7** (RTB geometry floor): 0 additional rejections over the 4,112 matched rows (of 11,162); positive control: the 1 row failing today is detected; median stop 3.0 ATR against a 0.10 ATR floor.
- **DEPLOY_WINDOWS: reasoned N/A.** Every objective reads rows opened after the deploy instant; no read spans a restart-sensitive window. A restart only empties the MCE cache, which shows up as `mce_no_context` and nothing else. Step 7 waits ≥ 30 min after deploy before reading the at-exit fill rate.

---

## 9. THE PLAN (each item back-references its finding)

| # | change | finding |
|---|---|---|
| P1 | `signal-orchestrator.ts:1725`: `atr: marketContext?.atr ?? sizingContext.atr` (comment updated: the B8.5k exit-neutral claim now cites §6) | §5 hop 2; scope §1 |
| P2 | `active-execution-engine.ts:7777`: drop the `?? 0` — write the key only when `metadata.atr` is a positive finite number | §5 hop 4 + deletion census |
| P3 | `market-context-engine.ts`: add read-only `getLastContextAtr` (no cache write, no TTL check) | §5 hop 8, §7.2 |
| P4 | engine exit archive `:5363`: pass `atrAtExit`, add snapshot keys `atrAtOpen`, `atrAtExitSource`, `atrAtExitAsOf` | §5 hop 7, §7 |
| P5 | runner exit archive `:3373`: same three keys + `atrAtExit` (it already has `atrAtOpen`) | §5 hop 7, §7 |
| P6 | runner shadow default `vts-runner.ts:1154` and TEC inputs `:4032`, `:4841`: **kept** — they read absent as 0 for the floor, which is the governed behaviour for a genuinely absent ATR (objective 2) | §5 hop 6 |
| P7 | no change to the RTB contract (`:203-206`), floor code, KD-36 settings, `sizingContext` | §2, §3 (#581) |
| T1 | **lane: engine `paper`/`active` (`atr_at_open`)** — orchestrator unit test: xStock signal with `marketContext.atr` and no `sizingContext.atr` stamps `atr`; crypto unchanged | P1 |
| T2 | **lane: engine** — open with no ATR stores no `atr_at_open` key and the TEC still takes the floor; open with ATR stores it | P2, objective 2 |
| T3 | **lanes: engine (`atr_at_open`) and VTS shadow `'vts'` (`atrAtOpen`)** — TEC table test in each caller's mode with KD-36 settings: same exit price and reason as the floor on a table of crossing ticks; discontinuity tick defers; state written; no break-even/trailing/moonbag reason | §6 |
| T4 | **controls: VTS-own xStock and crypto paper** — unchanged outputs on the same table | §6 |
| T5 | MCE getter: fresh / stale / missing → the three sources; expired entry still returned with its as-of | P3, §7.2 |
| T6 | both archive writers: `atr_at_exit` + snapshot keys written; undefined → NULL, never 0 | P4, P5 |

No item is `UNAUDITED`.

---

## 10. Step 10 owed (named now)
System Impact Map `:279`, `:143`, `:782` (deploy-instant boundary), `:2394` (stale note); System Manual `:422`, `:12329-12330`, `:13295`+ section, plus the archiver field and the floor's reach; `RUNNING_ISSUES` #972 closed with CC-B; the rest per the class matrix.

---

## 11. Plain summary

The audit confirmed the drop is one line: the orchestrator hands the RTB the wrong ATR field for xStock, so it travels empty all the way to the trade; the queue in between keeps whatever it is given. Removing the stored zero is safe because every reader already treats "missing" the same as zero. Moving xStock exits from the simple stop-or-target check onto the TEC's exit engine keeps the same stop and target prices with break-even and trailing off; the only new behaviours are the halt/split wait, saved exit state, and fewer warning lines. The exit record will take the ATR from the MCE's last reading for that symbol if it is no older than 30 minutes, and otherwise record why it is empty — that 30-minute bound is the one thing Langston is asked to rule on.

---

## 12. Staging reads (all `dt-sql`, read-only; scratchpad q25–q28)
- q25: `rtb_signals`-era round trip — crypto rtb rows with `metadata.atr` 6 / 6; xStock 0 / 102.
- q26: `module_constants` TEC/trailing/moonbag rows (break-even, `trailing_active`, `trailing_vts`, moonbag list, `target_lock_r`).
- q27: exits 7 d by writer × class joined to the symbol's last `pair_scan_archive.captured_at` before the exit.
- q28: `exit_decision_archive` 14 d by `source` × class, `count(atr_at_exit)`, zeros, positives; all-time count; column default/nullability and trigger list from the catalog.
