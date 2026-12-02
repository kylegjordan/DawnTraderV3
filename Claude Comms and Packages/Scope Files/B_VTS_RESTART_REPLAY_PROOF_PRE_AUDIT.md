# B-VTS-RESTART-REPLAY-PROOF — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture
owner: CC-C (ANALYST Claude) · issue: KD-121 · scope: `Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` (0b7347165) · status: STEP 4 of 11, round 2 — Langston SENT BACK the Step-4 review (Discord 1577826092167860247) with C-1..C-3, answered in the change list's STEP-4 ROUND 2 section and mapped in Part D · Step 2 CLEARED by Langston (Discord 1577760899517915160, 2026-12-02) with conditions C-1..C-4 and minors (a)-(f), folded in below and listed in Part D
facts cited at: `origin/migration/aws-supabase` = `c9e4850ba15d3f4911cccaa3bb5f9663c49cdfd2`; no file under `server/` or `scripts/` changed between it and `e8a2440f2` (the parent of this commit). The only aggregator-relevant difference from the serving build is noted in A7. **Step-3 re-confirm:** every telemetry-aggregator line cited here was re-read at `26ebb3596` (same lines as `c9e4850ba`). **Build identity (Step-4 C-1):** restart 719 RAN `dffd30c0e`, and the fixtures are stamped with it; `26ebb3596` is kept as the separate `code_read_ref`. Between the two, `telemetry-aggregator.ts` differs only in the B-SYMBOL-CLASS-IDENTITY P10 friction source inside `getRankedPairs` (outside the assertion surface; `recordPairTelemetry` byte-identical), and the `vts-runner.ts` close-site call sits at `:4437` (ran) / `:4435` (read).
staging measurements: serving `dffd30c0e`, process start 2026-12-02T11:45:00Z (restart 719, boot ms 1796211900000); reads taken 17:04Z–18:08Z.

⛔ **KD-121 APPROVES PROOF ONLY.** No runtime file changes, no reconnect, no storage build, no cost capture, no boot wiring. The KD-119 hold stays.

---

## 0. PREVIOUSLY STATED → NOW (every change from the scope, before anything else)

| # | PREVIOUSLY STATED (scope) | NOW | REASON |
|---|---|---|---|
| 1 | archive outcome joined to the close by `captured_at` ≈ `closed_at` within 1 s (§3 step 1) | **key join**: `exit_decision_archive.trade_id = vts_open_trades.id::text`; the 1 s window is retired and named a defect | the archiver writes `trade_id: input.tradeId` (`exit-decision-archiver.ts:23`, `:71`, `:106`); two ARKG closes sit 683 ms apart, so a time window can mis-join (condition 8) |
| 2 | close score inputs come from `vts_open_trades` + `exit_decision_archive` (objective 1 proof) | close score inputs come from the **VTS JSON ledger** (`logs/virtual_trades/YYYY-MM-DD.json`), opens from `vts_open_trades`; the archive supplies **coverage only** | the archive row carries no `hybridScore`/`regimeWeight`/`predictiveConfidence`; the JSON record carries all of them plus `assetClass`, `entryTime`, `exitTime`, `resultType` |
| 3 | (implicit) the JSON `id` identifies a close | the JSON key is **`signal.id`**, which equals `vts_open_trades.id`; the top-level JSON `id` is a different format and **not unique** (11 duplicates in 668 records) | measured on the 12-01/12-02 files |
| 4 | "signal/open write — crypto pairs" | confirmed: **opens write telemetry for crypto only**; xStock opens go through `registerOpenVtsTrade` (`eval-cycle` :1388) with no telemetry write | code read at the ref |
| 5 | join coverage: NOT measured | **377 of 377 filled closes (100%)** in the 24h window have an archive row; the 52 without one are exactly the 52 `never_filled` | A3 below |
| 6 | event-time offset: open +99 ms, close **−33 ms** | opens **+94 / +99 / +102 ms** (min/median/max, n=4) vs `opened_at`; closes **+247 / +431 / +1,435 ms** (n=137) vs the JSON `exitTime` | the −33 ms was measured against the DB `closed_at`, a different clock (the soft-close UPDATE), not the event time the close carries |
| 7 | third ARKG close "unexplained" | **resolved**: of the three ARKG rows, one is the real close, one is its twin (`…20py79d_twin`), one is a shadow; only the real one writes | A5 |
| 8 | MIN_SAMPLES 3 not applied (scope §2.1) | unchanged and re-confirmed; `this.minSamples` (`:131`) has no reader | — |
| 9 | the restart restores nothing useful | unchanged: boot runs `flushStaleTelemetry` (`:1678` → clear at `:619`), then the module function restores `cascadeHistory` only; quoted at `26ebb3596`: `:1678` `telemetryInstance.flushStaleTelemetry();` | — |
| 10 | "close success" is an ordering input (objective 2 wording) | **success is not an ordering input**; it enters only `successRate` (`:253-255`) | condition 6 |

---

## PART A — THE AUDIT

### A1. Sources read (the six)
| # | source | read | what it settled |
|---|---|---|---|
| 1 | code at the ref | `telemetry-aggregator.ts` :127-275, :617-625, :893-960, :1300-1330, :1498-1571, :1638-1711; `vts-runner.ts` :935, :2809, :3515-3640, :4249-4270, :4435-4452, :4597, :6155-6180; `vts-service.ts` :427-443; `server/services/data-archive/exit-decision-archiver.ts` :23/:71/:106; `routes.ts` :673-703 and :706-760 (`/api/pairs/ranked`); `daily-partition-cutover.ts` :68; `b75-retention-sweep.ts` :221 | A2-A6 |
| 2 | runtime + DB | `vts_open_trades`, `exit_decision_archive`, `module_constants` (via `dt-sql`); the JSON ledger files; `/api/pairs/ranked` ×3 and `/api/telemetry/summary` (via `dt-api`) | A3-A6 |
| 3 | System Impact Map | §7.6 (KD-119 row-2 duty), :576 (`#597`), :879-883 | silent on the post-restart empty map and the composite formula → Step 10 (scope §5) |
| 4 | System Manual | :2713, :2978, :3028, :3178, :3211, :3509, §10 | §10 lists `volZ`/`trendZ`/`successRate` as ranking inputs and still names deleted pool aggregates → Step 10 (scope §5) |
| 5 | ledger | `RUNNING_ISSUES` `#624`, `#1024`, `#597`, `#558`; KD-119 pack §6 | `#1024` follow-up 2 is now homed (A8) |
| 6 | `bridge/canonical/` | `Execution_Flow:353`, `Phase_11:293` | "Top telemetry scores" only; **silent on restart** — a finding, recorded at Step 10 |

### A2. Component census (§9.5(a)) — the telemetry map `pairTelemetry` (`:128`, keyed by bare ticker, written at `:271` `this.pairTelemetry.set(symbol, recent);` — `:214` `this._recordCount++;` is the counter, `:216` the `.get`)
| question | members |
|---|---|
| writes | **exactly two** call sites of `recordPairTelemetry`, both `vts-runner.ts`: close `:4435` (all classes), open `:6164` (crypto) |
| reads | `getCompositeScore` `:893` (last entry in write order), `getTopPairsWithPool` `:926`, `getRankedPairs` `:1300`, summary `:1498`, drift/efficiency readers at the window sites `:659`, `:973`, `:1101`, `:1181`, `:1240` |
| mutates | the writer's own per-symbol prune `:219` |
| deletes | **three deleters, corrected at Step 3** (the Step-2 census named one): (1) `flushStaleTelemetry` `:617` (clear `:619`) — one caller, at boot (`:1678` `telemetryInstance.flushStaleTelemetry();`); no periodic flush · (2) `_clearPairTelemetryForTests` `:1219-1224` (clear `:1223`) — throws unless `NODE_ENV=test` or `VITEST`; callers are tests only (`b47-per-class-regime.test.ts:70`) · (3) the public `clear()` `:1441-1445` (clear `:1442`) — **no production caller**: every `.clear()` call in the 26 non-test files that import the module was read at the ref and none is on the aggregator; its one caller is `server/tests/unit/telemetry-aggregator.test.ts:207`. See finding A11 |
| schedules | the singleton's persist timer (`:1683` `telemetryPersistTimer = setInterval(() => persistTelemetryState(telemetryInstance!), 60 * 1000);`) persists state; the module rehydrate (`:1656-1673`) restores `cascadeHistory` only |

**Excluded from writing (read at the code):** never-filled closes (~`:3825`/`:3911`), twins (~`:4338`/`:4375`), shadow closes (separate routine ~`:4696`; comment `:935`, allowlist `:4597`), and **unpriced closes** — `closeVtsTradeUnpriced` documents "WHAT IT NEVER WRITES, BY CONSTRUCTION: … telemetry" and its body (`:3596-3622`) calls only `archiveVtsExit` and `finishVtsClose` (`:3519`), neither of which contains a telemetry call (the only two call sites are above).
Per-class instances (`asset-class-instances.ts:142-193`) are separate in-memory objects and receive no VTS writes.

REVIEWER: claim-only · what other states are consistent with "exactly two writers" · 6 alternatives listed · re-derived y (all leads closed). ⚠️ The reader did NOT run the rename check (`git log --diff-filter=R`); the method-name search covers a renamed file but not a renamed method. ⚠️ **The Step-2 census also named one DELETER where there are three** (`:1223`, `:1442` missed) — the reader was asked about writers only. Re-derived at `26ebb3596` at Step 3 (deletes row above); neither extra deleter runs in production, so no Part A conclusion moves.

### A3. Coverage over `[T−24h, T]` (condition 1, 8) — T ≈ 18:05Z
Population: every non-shadow, non-twin VTS close in the window (429 rows), archive presence by key join, JSON `resultType` by `signal.id`.

| class | archived | JSON resultType | count |
|---|---|---|---|
| crypto | yes | stop_loss / take_profit | 31 / 1 |
| crypto | no | never_filled | 5 |
| xStock | yes | stop_loss / take_profit / timeout | 225 / 98 / 21 |
| xStock | yes | **absent from JSON** | 1 |
| xStock | no | never_filled | 47 |

- **Filled closes archived: 377/377 (100%). Unarchived: exactly the 52 never-filled** — which write no telemetry either, so they are not missing inputs.
- The one close absent from the JSON is HPQ `vts_xstock_spot_1795558121171_ms7hmtj`, closed 12-01 22:09:36Z as `time_stop_unpriced`, price NULL — an unpriced close, which by construction writes neither JSON nor telemetry (A2). Not a gap.
- **Partitions:** daily from 2026-12-01 (`daily-partition-cutover.ts:68`); rows per day 11-30 = 117, 12-01 = 430, 12-02 = 291 — no hole at the cutover. **Retention:** `exit_decision_archive.hot_retention_days` = 30 (`module_constants`, set 11-10), so a 24h window is always hot.
- ⚠️ This coverage was measured during Step-2 discovery, BEFORE the levels in B6 were written. B6's levels bind the re-run at Step 7, not this number.

### A4. The exactness replay (objective 2) — already run once, offline, over `[boot, T]`
- **Clock:** each event replayed at its durable time — opens `opened_at`, closes JSON `exitTime`; ascending; same-millisecond ties in JSON file order (`logTrade` appends, so file order is write order).
- **Results:** snap1 17:04:33Z **134/134**, snap2 17:12:57Z **135/135**, snap3 **141/141** — exact in symbol set, order, and score **at the route's 4 dp** (`getRankedPairs` sorts on the full-precision composite, `:1332`, then emits `:1380` `score: parseFloat(p.score.toFixed(4)),`). *(Corrected at Step 3: the Step-2 text said "full precision"; the snapshots carry 4-dp scores, so full precision was never compared. Order comes from the full-precision sort.)*
- **Chain** at T 17:43:54.663Z: **181 events since boot** (6 opens, 175 closes) on **141 symbols**, after skipping 134 never-filled and 278 twins — equals `/api/telemetry/summary` `pairCount` 141 and `totalSamples` 181.
- **Natural negative controls** (each produced a mismatch): the wrong class filter; taking the FIRST max on the FTNT tie; sorting on 4-dp-rounded scores (swapped 3 pairs).
- **Same-symbol gaps:** 35 symbols have >1 event; minimum gaps FTNT 0 ms and HUM 0 ms (same millisecond, ordered by file), then DDOG 60,045, APP 120,005, SLV 240,002, KLAC 360,002 ms.

### A5. The third ARKG close (condition 11)
Three ARKG rows closed in the window: the real close (writes, `:4435`), its twin `…20py79d_twin` (excluded), and a shadow (separate routine, no write). The `[11.4C.1][BLOCKED]` line (`:207`) fires only for a non-`vts` caller and is not involved. Had the shadow written, ARKG would read 0.19949, not 0.3512; the live value is 0.3512, consistent with the code.

### A6. The JSON ledger is the close substrate — and it is fragile (objective 4/5)
`logTrade` (`vts-service.ts:427-443`) does a non-atomic read → parse → push → rewrite of the whole day file. **Any `readFile` rejection** (not only a parse failure — the `catch {}` swallows all of them) silently resets to `[]` and **overwrites the day**; two interleaved calls can drop one write; the file is dated by WRITE time, not event time. **In the exactness window no loss occurred** (chain 181 = summary 181). This is a durability risk for any restore that depends on the ledger, named in B4 and proposed (not built) in B5.

### A7. Deployed vs ref
The only aggregator difference between serving `dffd30c0e` and the ref is `99c1c5fe7` (`getRankedPairs` display friction) — it does not touch the map, the composite or the sort. The harness runs against the ref.

### A8. Dependency — `#1024` follow-up 2 (CC-A)
`RUNNING_ISSUES` now homes B-SYMBOL-CLASS-IDENTITY follow-up 2 (class-keyed telemetry store and ideal-pool read) at SPRINT row 19, after that row's deploy and before its Step 11. **This proof is of today's ticker-keyed shape; it must be re-run against the class-keyed shape once that lands.** The harness is written so the re-run is a fixture refresh, not a rewrite (B1).

### A9. Pre-boot summary nuance (found while designing the T−25h control)
`pairCount` is `this.pairTelemetry.size` (`:1570`) and the only flush is at boot (`:1678`); old entries are pruned per symbol only on that symbol's next write (`:219`). So a process up for more than 24h carries symbols the ranking has already windowed out, and **its summary counts them**; a restore that replays only `[T−24h, T]` would not. The ranking is unaffected (read-filtered at `:934`/`:1320`). Named in B4; reproduced, not fixed.

### A10. Observation — `successRate` arithmetic (symptom only)
`:253-255` counts prior entries whose running `successRate > 0.5`, plus this write's success — not prior successes. It is not a ranking input. **No cause is claimed**; its history and intent have not been read.
**Second half (Langston's find, Step-2 clearance):** `vts-runner.ts:2809` sets `profit: undefined, // Directive 11.6` in the open's trade record, and the open write at `:6171` is `success: (tradeRecord.profit ?? 0) > 0` ⇒ **every open writes `success: false`, by construction.** Not a ranking input either (`getCompositeScore` `:893` reads only finalScore / hybridScore / regimeWeight / predictiveConfidence). DISPOSITION: folded into this batch — the harness reproduces both as-is; the Step-3 provenance read covers `:2809` + `:6171` beside `:253-255` (`git log -S`, introducing commits) before either is called anything. No runtime change (KD-121 is proof only).
**Provenance read (Step 3, done at `26ebb3596`):**
- `:253-255` arrived in `ed9b10ab0` (2026-01-05, Directive 10.8 *Adaptive Scanning Intelligence*, spec attached as `attached_assets/Pasted--Directive-10-8-Adaptive-Scanning-Intelligence-Dual-Poo_1767635127473.txt`). The spec asks only for "adaptive pool success metrics" (its line 176); it states no formula. The counting form is not traceable to any stated intent.
- The open write `success: (tradeRecord.profit ?? 0) > 0` arrived in `2bc1b5d1d` (2026-01-10). At that commit the open's `profit` was a simulated exit, computed at open, so the expression was meaningful then.
- `5c0e11452` (2026-01-18, Directive 11.6 *VTS Real-Price Simulation*, spec `attached_assets/Pasted--Directive-11-6-VTS-Real-Price-Simulation-Trade-Resolut_1768762066114.txt`) moved resolution to real prices and set `profit: undefined` at open (`:2809`). The spec does not mention telemetry or `success`, and the telemetry write was not updated.
- **Reading:** the always-false open `success` is a candidate for rule-24 outcome 3 (legacy from the simulated-exit era), not a defect. The `:253-255` form is unspecified. Neither feeds the ranking. **Not certified as a disposition; the harness reproduces both as-is.**
- DISPOSITION (both halves): proposed beside A11 as an item for `#1024` follow-up 2 (CC-A, SPRINT row 19), which rewrites this store. Pending CC-A's acceptance; if not accepted, asked to Kyle. No KD-121 work beyond reproduction.

### A11. Finding — a public `clear()` with no production caller (found re-deriving the census at Step 3)
`TelemetryAggregatorService.clear()` (`:1441-1445`) empties `pairTelemetry` and `cascadeHistory`. No production code calls it (A2 deletes row; population = the 26 non-test importing files); its only caller is a unit test. It is a live public deleter of the map this batch proves, reachable by any future caller. `_clearPairTelemetryForTests` is a guarded test hook and is NOT in this finding. KD-121 may not touch runtime code. DISPOSITION: proposed as an item for the existing `#1024` follow-up 2 (B-SYMBOL-CLASS-IDENTITY, CC-A, SPRINT row 19), which rewrites this store — pending CC-A's acceptance; if not accepted, asked to Kyle. Rule 18 applies at that home (delete with blast-radius proof, `DELETED_COMPONENTS_LOG`).

### A12. Finding — an xStock VTS open writes no telemetry (found building the extractor at Step 3)
`registerOpenVtsTrade` (`vts-runner.ts:5150-5318`, called from `server/asset_classes/xstock_spot/eval-cycle.ts:1388`; introduced `914a25e05`, B79.0m.b) records an xStock VTS open without reaching the `:6164` open write — at `26ebb3596` neither file calls `recordPairTelemetry` on that path (control: the same search finds `:4435` and `:6164` in `vts-runner.ts`; at the ran ref `dffd30c0e` the close call is `:4437`). So the live map holds xStock **closes** only, and a replay that included xStock opens would replay writes the map never received. Measured: with crypto opens only, the chain is 181 events, equal to the live summary's `totalSamples` 181, and all three snapshots match exactly. Not a ranking defect — the replay reproduces the live behaviour as-is. **Step-4 C-3 (stated on the event population, not on the 181 total):** in [boot, snap3] the ledgers hold 230 xStock opens and 171 xStock closes. Had the opens written telemetry, the map at snap3 would hold 210 xStock symbols, 131 of them open-latest; live shows 133 xStock pairs and 0 open-latest (the 141 live pairs are 137 close-latest + 4 open-latest, all 4 crypto). Its intent (whether xStock opens were meant to skip telemetry) has not been read and is **not called anything here**. DISPOSITION: folded into this batch — the extractor selects crypto opens by default (`sys.argv[5]`, docstring cites this finding); the intent question goes beside A10/A11 as an item proposed for `#1024` follow-up 2, pending CC-A's acceptance.

---

## PART B — THE PLAN (each item points back to its finding)

**B1. The harness — one vitest file, CI-runnable** (← A2, A4, A8; objectives 2, 3)
`server/tests/unit/kd121-telemetry-replay.test.ts` builds `new TelemetryAggregatorService()` (the existing unit-test pattern, `server/tests/unit/telemetry-aggregator.test.ts:15`), feeds committed fixtures (every event carrying `caller: 'vts'` — without it the M70 guard `:206-208` drops the write) through `recordPairTelemetry` with `vi.setSystemTime(eventTime)` before each write — **the clock mechanism; no runtime file is edited** (objective 6) — and asserts against committed snapshots. Fixtures: `server/tests/fixtures/kd121/events.json` (the chain) and `snapshots/*.json` (ranked + summary). Assertions:
1. **monotonicity** — event times non-decreasing; equal times keep fixture order;
2. **exactness** — per snapshot, `getRankedPairs` set, order, and score at the route's 4 dp (`toFixed(4)`, `:1380`) equal the snapshot; the harness also records each symbol's full-precision `getCompositeScore`, so order is checked against the full-precision sort (`:1332`). `getRankedPairs` drops `score <= 0` (`:1326`). `getTopPairs` equals the ranked set minus the `|s−0.5| < 0.001` band and the `[0, 0.001]` band (its filter is `score > SCORE_TOLERANCE`, so an exact 0 is excluded too);
3. **chain** — `pairCount` and `totalSamples` equal the snapshot's summary; per-symbol `sampleCount` and `successRate` recorded. *(Step 3: the live capture covers `pairCount`/`totalSamples` through the summary only; per-symbol `sampleCount`/`successRate` are compared against an INDEPENDENT Python reimplementation of the `:219` prune and the `:253-255` formula, not a live read. `regimeScore` is asserted for open-latest pairs only — a close carries none, A4/B4.)*
4. **`lastUpdated` per-writer signed band** — opens `[0, +500] ms`, closes `[0, +2,000] ms` from the durable time (tolerance applies to this comparison only). ⚠️ **Stamp-fidelity checks, never order evidence:** the minimum same-symbol gap is 0 ms (FTNT, HUM), so no band can certify ordering; order rests on the A4 tie rule (JSON file order), which `logTrade`'s append order makes sound within one day file;
5. **T−25h prune control** — a synthetic symbol with one event at T−25h is ABSENT from `getTopPairs`/`getRankedPairs` and PRESENT in `pairCount` (A9); if either half differs, the control has failed.

**B2. Mutations, pre-registered** (← A4, A2; condition 3, objective 3). Each MUST fail; the field expected to differ is fixed now:
| # | mutation | inserted | field pre-registered to differ |
|---|---|---|---|
| M1 | class flip: POPCAT open `crypto_spot` → `xstock_spot` | in place | the per-class `pairCount` read through `getDominantRegimeForClass` (crypto 8→7, xStock 133→134). *(Step 3: the ranked output carries no `assetClass` field, so the class is read where the live route exposes it, `globalRegimeByClass`.)* |
| M2 | epoch: one real pre-boot close (a symbol absent from the post-boot set) | at its true ascending position | the ranked SET (one extra symbol) and `totalSamples` +1 |
| M3 | open↔close, **injected as the `success` formula** (C-2): one winning **xStock** close (AMZN/USD, `vts_AMZN_USD_1796213524218`; `netPnl > 0` true, `:4437` at the ran ref `dffd30c0e` / `:4435` at `26ebb3596` — the round-1 citation `:4442` was wrong) written with the open's formula `(profit ?? 0) > 0`, `profit` undefined (`:2809`, `:6171`) ⇒ `false` | at the close's time | that symbol's `successRate` (true 0.6667 → 0.0 under the open formula) |
*(Step 3: the window holds four crypto closes, all losing, so no winning crypto close exists to mutate. The `:253-255` formula does not read asset class, so an xStock close exercises the identical path. `successRate` is read from the private map, `(svc as any).pairTelemetry`; no route exposes it, and its reference values come from the independent Python replay.)*
A mutation that passes is recorded as a finding (the proof does not discriminate on that axis), never as a pass.
**M3 surface (C-2):** the write payload carries no open/close flag; at that boundary the axis is exactly (i) `volZ`/`trendZ` present (open, `:6179-6180`) vs absent (close) and (ii) the `success` formula. M3 injects (ii). (i) is not inert: it writes `pairZScoreHistory` (`:230-237`), read by the drift readers at `:659`, `:973`, `:1101`, `:1181`, `:1240` — outside the ranking, but a real surface. The axis is **not** declared non-discriminating.

**B3. The staging extractor** (← A3, A6; objective 1, condition 1, 8). `scripts/analysis/kd121_replay_extract.py` + `kd121_replay_extract.sql`, read-only (`dt-sql` stdin, the JSON files read in place). It emits the event chain for any `[start, T]` (boot or T−24h), skipping never-filled, twins and shadows, keyed by `signal.id`; joins the archive by `trade_id` for coverage; and writes the fixture B1 consumes. Committed with its SQL.
*As built at Step 3 (amends the paragraph above; the plan text is kept so the change is visible):* **two scripts, SQL embedded, no `.sql` file.** (a) `scripts/analysis/kd121_replay_extract.py` emits the event chain only — opens from `vts_open_trades` (`id like 'vts%'`, crypto by default per A12), closes from the JSON ledger (never-filled, twins and out-of-window records skipped). It does **not** filter shadows explicitly: a shadow open is not in its open population only if its id does not start `vts`, and a shadow close is excluded only because shadows do not reach the ledger — both NOT RE-READ (Part C item 2); on rows, chain 181 = summary 181 is the only support. (b) **Coverage is a separate script, `scripts/analysis/kd121_coverage.py`.** It reads closes from `vts_open_trades` (shadows excluded by `context.shadow`, twins by `mtTwin` and `_twin` in the id), joins the archive by `trade_id = id`, and joins the ledger by **symbol + `exitTime` within 5,000 ms of `closed_at`**, ties broken by `entryTime` = `opened_at` within 5,000 ms; a match counts only when exactly one candidate remains. ★ **Not `signal.id`: the ledger does not carry the trade id.** A base close is written as `vts_<SYM>_<exitTime>` (`vts-service.ts:950`, Directive 11.6D, origin `e0ddd42dc`); only a twin carries the base id (`mtPairId`), and a never-filled record keeps it (matched by id). A different key by design, not a defect. **Positive control:** the first run joined the ledger by id and read **0%** — the instrument can report failure.

**B4. The objective-4 table — every `recordPairTelemetry` input** (← A2, A4, A6, A9; condition 7). Three states: RECONSTRUCTABLE (durable source) · NOT RECONSTRUCTABLE · **ABSENT AT WRITE AND DEFAULTED (with the default)**.
| input | open (`:6164`) | close (`:4435`) | state |
|---|---|---|---|
| assetClass | `vts_open_trades.asset_class` | JSON `assetClass` | reconstructable |
| finalScore | — | — | **absent at write, defaulted to 0** (`?? 0`, `#558` A2) |
| hybridScore / regimeWeight / predictiveConfidence | open row | JSON top level | reconstructable; a durable NULL replays as `undefined` → defaults 0 / 0 / 0.5 (`:246-249`) |
| success | always `false` — `(profit ?? 0) > 0` with `profit: undefined` (`:2809`, `:6171`) | `netPnl > 0` | reconstructable (open: constant; close: JSON P/L) |
| event time (`lastUpdated`) | `opened_at` +94…+102 ms | `exitTime` +247…+1,435 ms | **NOT RECONSTRUCTABLE exactly** — the write-time clock is not stored; ordering holds within the measured bands |
| within-millisecond order across files | — | JSON file order | reconstructable within one file; **not across the DB/JSON boundary** if an open and a close share a millisecond (none in window) |
| volZ / trendZ | not stored | not written | **NOT RECONSTRUCTABLE** — not composite inputs, so ranking is unaffected |
| pool, regime, signalType, strategy, pattern | open row | JSON | reconstructable (Step 3 confirms each column) |
| ledger durability | — | `logTrade` non-atomic | **risk**: any `readFile` rejection erases the day (A6) |
| `pairZScoreHistory` | volZ/trendZ (open only) | — | **NOT RECONSTRUCTABLE** — a second in-memory map, boot-empty, never persisted, reference-shared into every entry (`:238-239`); a `[T−24h,T]` replay rebuilds it shallower than a long-running process; drift readers only, not a ranking input |
| long-run summary | — | — | a `[T−24h,T]` restore's `pairCount` differs from a >24h process (A9) |
| BTC (benchmark) | — | — | closed (C-4): never excluded upstream; force-INCLUDED only under `?pool=benchmark` (`routes.ts:707-728`, with score-0 placeholders). The harness asserts the unfiltered read only |

**B5. Capture proposals — typed and stamped, for Kyle, no home taken** (← B4; objective 5). Proposed only for the NOT RECONSTRUCTABLE rows that would matter to a restore: (a) the telemetry write time (`timestamptz`, stamped class/source/build/session) — needed only if `lastUpdated` must be exact; (b) an atomic, append-only close ledger replacing the read-rewrite JSON (the durability risk: any `readFile` rejection, not only a parse failure, rewrites the day from `[]`); `volZ`/`trendZ` need nothing because they do not rank. Rows 103 and 123 are related contracts, not homes. **Placement waits for Kyle's list.**

**B6. Pre-registered levels** (← A3, A4; condition 9). Written before the Step-7 re-run:
- **Population:** the Step-7 re-run reads a **fresh** window, not the same 429 rows, so it does not re-grade its own discovery evidence.
- **Coverage:** PROCEED at ≥ 99.0% of filled, non-shadow, non-twin closes keyed to an archive row AND to a JSON record carrying all three score fields; any close below that, or any missing score field, is a **named finding** with its rows listed.
- **Exactness:** PROCEED only if every snapshot in the set matches on set, order (full-precision sort) and the route's 4-dp score, and the summary matches on `pairCount` and `totalSamples`. **One mismatch is a finding, not a partial pass.**
- **Mutations:** all three fail on their pre-registered field.

**B7. Post-restart read — Δ and an entailment finding, NOT a pass/fail control** (← A2; condition 10; C-1). The empty map after a restart is **entailed**: boot builds a fresh service (`:1675`), flushes an already-empty map (`:1678`), and the rehydrate restores `cascadeHistory` only (`:1656-1669`). It has no failing branch on any build, so it is recorded as a **finding** tied to the System Impact Map §7.6 gap, never as a pass.
- **Measured:** Δ = boot (PM2 `pm_uptime`) → the first VTS telemetry write after it (first post-boot crypto open in `vts_open_trades`, or close in the JSON ledger, whichever is earlier), read after the fact.
- **Pre-registered reads:** `/api/telemetry/summary` and `/api/pairs/ranked?limit=1000` (unfiltered, no `pool=benchmark`), taken as soon as the restart is seen.
- **Void condition (paper mode only — Step-4 C-3):** valid only if the summary's `totalSamples == 0`. In live mode the boot rehydrate (`telemetry-aggregator.ts:788-830`, `mode='live'`, up to 100 rows) refills the map, and `shouldPersist()` (`telemetry-repository.ts:110-117`) is false in paper mode, so the empty-map reading holds for paper mode only; the live case is folded into the `#1024` fu2 re-run. For a process under 24 h old that equals `getRecordCount() == 0`: every write increments the counter (`:214`) and reaches the map (`:271`) with no return between, and the prune (`:219`) removes only entries older than 24 h. There is no HTTP route for `getRecordCount`, hence the proxy. A non-zero read is **void (late)**, not failed.
- **Slot:** the next restart (the 22:15–23:48Z deploy slot); fallback, the next restart of any origin.

**B8. The snapshot set — one process start** (condition 4). The exactness set (snap1-3) all lie inside restart 719. **No `DEPLOY_WINDOWS` row is filed at Step 2**, because nothing is being observed that a deploy could spoil: the existing set is complete, and the empty-map control *wants* a restart (a second one before the read only recreates the same empty state). The Step-7 re-collection will file its own `open` row when it starts.
⛔ **STEP-7 ENTRY CONDITION (C-3): before the fresh snapshot set is collected, a `DEPLOY_WINDOWS` `open` row with a `review_by` is filed for the collection window and read back. Langston gates Step 8 on it.** The B7 read needs no row (it wants the restart).

---

## PART C — RECORDS

- **Steps 6 and 7, judged:** nothing deploys — the diff is the harness, its fixtures, the extractor and governance documents (objective 6, checked by path list at Step 4); **Step 6 is N/A**. Step 7 runs the harness in CI and the extractor on staging, re-collects a fresh snapshot set, and views the ranking on the **Analytics page** (`/analytics`, which hosts the ranked list via `top-batch.tsx` and the benchmark list) in Claude-in-Chrome. The Analytics page is neither the main Dashboard nor an AI page; the summary's host is the Goals Engine diagnostics tab (`/goals-engine`).
- **UNAUDITED:** none — every plan item cites a Part A finding.
- **Fixture provenance (C-4):** every committed fixture carries a header stamp — ref, process restart number (719 for the existing set), collection window — and `caller: 'vts'` on every event. Snapshots come from the route; `signalType` (rewritten by `getTypeForStrategy`), `frictionScore`, `frictionLabel`, `frictionColor`, `isBenchmark` and `poolType` are route-derived and **outside the assertion surface**.
- **NOT RE-READ (load-bearing, not sent to a reader):** (1) "the signal-time `tradeRecord` score fields equal the saved open row" — supported by 6 opens across three exact snapshots, not by a reader; (2) "shadow closes never write" — code-read; on rows it is supported only by chain 181 = summary 181; whether shadow closes appear in the JSON at all is not re-read; (3) ~~the BTC row in B4~~ closed by C-4; (4) the method-rename gap in A2; (5) A11's "no production caller" — population is the 26 files that import the module; a caller reaching the singleton without importing it is not excluded.
- **Governance gaps folded into Step 10:** System Impact Map §7.6 (post-restart empty map, composite formula, A9); System Manual §10 (formula, real inputs, deleted aggregates); `bridge/canonical/` silence on restart.
- **Dependency:** `#1024` follow-up 2 (A8) — re-run owed after it lands.
- **Step-3 result:** the replay is now a committed vitest, `server/tests/unit/kd121-telemetry-replay.test.ts` (fixtures `server/tests/fixtures/kd121/`, extractor `scripts/analysis/kd121_replay_extract.py`), harness commit `17854755c`. **11/11 pass:** stamp check; per snapshot, exact match on every asserted field plus the `getTopPairs` band identity; M1, M2 and M3 each break exactly their pre-registered field; the T−25h control holds in both arms (held at T−25h, ranked first at T−23h). **Coverage at the replay window** (`kd121_coverage.py`, boot 2026-12-02T11:45:00.067Z → snap3 17:43:54.795Z): 196 non-shadow, non-twin closes = 175 filled + 21 never-filled (none archived, none written to telemetry); **filled closes archived AND carrying all three score fields: 175/175 = 100.0%, none below**. Ledger match: 4 same-symbol ties, all 4 narrowed by `entryTime` (delta 0 ms); `exitTime − closed_at` −1,458 to −278 ms (n 175); no ledger read failures. Cells: crypto stop_loss 4; xStock stop_loss 87, take_profit 71, timeout 13. ⚠️ This is the build's own window, not B6's fresh one — **B6 still binds the Step-7 re-run.**

## Plain-language summary
The audit confirms the ranking can be rebuilt from records we already keep: three live snapshots, 134 to 141 pairs each, were reproduced exactly in order and score, and every filled VTS close in the last day has its saved outcome. What cannot be rebuilt exactly is the precise moment each ranking entry was written (we know it to within about a second and a half), and two side numbers nobody ranks on. The one real risk found is that the file holding closed VTS trades is rewritten whole each time, so a single bad read could wipe a day. The plan turns the one-off replay into a permanent test that runs in CI, adds three deliberate corruptions that must break it, and lists the missing pieces as proposals for Kyle.

---

## PART D — STEP-2 CLEARANCE (Langston, 1577760899517915160) AND WHERE EACH ITEM LANDED
| item | landed in |
|---|---|
| find `vts-runner.ts:2809` | A10, B2 M3, B4 success row |
| C-1 B7 entailed; Δ kept; void condition | B7 |
| C-2 M3 named as the `success` formula; `pairZScoreHistory` surface | B2 |
| C-3 Step-7 `DEPLOY_WINDOWS` entry condition | B8 |
| C-4 fixture stamp, route-derived fields, BTC, exact URL | Part C, B4, B7 |
| answers to judgement calls 3, 4 | B1.4, B6 |
| minors (a)-(f) | (a) A2 header and §0 row 9 quote the line text. At `26ebb3596` the call is `:1678` and the `setInterval` `:1683` (`:1677` is a comment, `:1682` the `if`); the write is `:271` · (b) B1.2 · (c) A6, B5(b) · (d) B4 · (e) A1 · (f) B1 |
| census correction (three deleters) | A2, A11 |
| precision correction (route emits 4 dp) | A4, B1.2, B6 |
| **Step-4 round 2 (Langston, 1577826092167860247)** | answered in `Change Lists/B_VTS_RESTART_REPLAY_PROOF_STEP4.md`, section STEP-4 ROUND 2 |
| C-1 restamp to the ran build | header (build identity); fixtures `stamp.ref` = `dffd30c0e`, `code_read_ref` = `26ebb3596`, `build_delta` |
| C-2 exact mutation sets, M4, unproved families | B2 (M3 line cite); change list round 2 — M1-M4 each assert an exact bad-field set; regime, source, regimeScore, lastUpdated band and sampleCount named as not mutation-proved |
| C-3 summary anchor, A12 on the event population, paper-mode qualifier | A12; B7 void condition; test header PAPER MODE ONLY paragraph; summary 181/141 at 17:43:54.663Z committed in snap3 |
