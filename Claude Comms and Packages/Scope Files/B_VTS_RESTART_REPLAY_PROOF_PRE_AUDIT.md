# B-VTS-RESTART-REPLAY-PROOF — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture
owner: CC-C (ANALYST Claude) · issue: KD-121 · scope: `Scope Files/B_VTS_RESTART_REPLAY_PROOF_SCOPE.md` (0b7347165) · status: STEP 2 of 11
facts cited at: `origin/migration/aws-supabase` = `c9e4850ba15d3f4911cccaa3bb5f9663c49cdfd2`; no file under `server/` or `scripts/` changed between it and `e8a2440f2` (the parent of this commit). The only aggregator-relevant difference from the serving build is noted in A7.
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
| 9 | the restart restores nothing useful | unchanged: boot runs `flushStaleTelemetry` (`:1678` → clear at `:619`), then the module function restores `cascadeHistory` only | — |
| 10 | "close success" is an ordering input (objective 2 wording) | **success is not an ordering input**; it enters only `successRate` (`:253-255`) | condition 6 |

---

## PART A — THE AUDIT

### A1. Sources read (the six)
| # | source | read | what it settled |
|---|---|---|---|
| 1 | code at the ref | `telemetry-aggregator.ts` :127-275, :617-625, :893-960, :1300-1330, :1498-1571, :1638-1711; `vts-runner.ts` :935, :3515-3640, :4249-4270, :4435-4452, :4597, :6155-6180; `vts-service.ts` :427-443; `exit-decision-archiver.ts` :23/:71/:106; `routes.ts` :673-703; `daily-partition-cutover.ts` :68; `b75-retention-sweep.ts` :221 | A2-A6 |
| 2 | runtime + DB | `vts_open_trades`, `exit_decision_archive`, `module_constants` (via `dt-sql`); the JSON ledger files; `/api/pairs/ranked` ×3 and `/api/telemetry/summary` (via `dt-api`) | A3-A6 |
| 3 | System Impact Map | §7.6 (KD-119 row-2 duty), :576 (`#597`), :879-883 | silent on the post-restart empty map and the composite formula → Step 10 (scope §5) |
| 4 | System Manual | :2713, :2978, :3028, :3178, :3211, :3509, §10 | §10 lists `volZ`/`trendZ`/`successRate` as ranking inputs and still names deleted pool aggregates → Step 10 (scope §5) |
| 5 | ledger | `RUNNING_ISSUES` `#624`, `#1024`, `#597`, `#558`; KD-119 pack §6 | `#1024` follow-up 2 is now homed (A8) |
| 6 | `bridge/canonical/` | `Execution_Flow:353`, `Phase_11:293` | "Top telemetry scores" only; **silent on restart** — a finding, recorded at Step 10 |

### A2. Component census (§9.5(a)) — the telemetry map `pairTelemetry` (`:128`, keyed by bare ticker, written `:216`)
| question | members |
|---|---|
| writes | **exactly two** call sites of `recordPairTelemetry`, both `vts-runner.ts`: close `:4435` (all classes), open `:6164` (crypto) |
| reads | `getCompositeScore` `:893` (last entry in write order), `getTopPairsWithPool` `:926`, `getRankedPairs` `:1300`, summary `:1498`, drift/efficiency readers at the window sites `:659`, `:973`, `:1101`, `:1181`, `:1240` |
| mutates | the writer's own per-symbol prune `:219` |
| deletes | `flushStaleTelemetry` `:617` — **one caller, at boot** (`:1678`); no periodic flush |
| schedules | the singleton's persist timer (`:1683`, 60 s) persists state; the module rehydrate (`:1656-1673`) restores `cascadeHistory` only |

**Excluded from writing (read at the code):** never-filled closes (~`:3825`/`:3911`), twins (~`:4338`/`:4375`), shadow closes (separate routine ~`:4696`; comment `:935`, allowlist `:4597`), and **unpriced closes** — `closeVtsTradeUnpriced` documents "WHAT IT NEVER WRITES, BY CONSTRUCTION: … telemetry" and its body (`:3596-3622`) calls only `archiveVtsExit` and `finishVtsClose` (`:3519`), neither of which contains a telemetry call (the only two call sites are above).
Per-class instances (`asset-class-instances.ts:142-193`) are separate in-memory objects and receive no VTS writes.

REVIEWER: claim-only · what other states are consistent with "exactly two writers" · 6 alternatives listed · re-derived y (all leads closed). ⚠️ The reader did NOT run the rename check (`git log --diff-filter=R`); the method-name search covers a renamed file but not a renamed method.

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
- **Results:** snap1 17:04:33Z **134/134**, snap2 17:12:57Z **135/135**, snap3 **141/141** — exact in symbol set, score at full precision, and order.
- **Chain** at T 17:43:54.663Z: **181 events since boot** (6 opens, 175 closes) on **141 symbols**, after skipping 134 never-filled and 278 twins — equals `/api/telemetry/summary` `pairCount` 141 and `totalSamples` 181.
- **Natural negative controls** (each produced a mismatch): the wrong class filter; taking the FIRST max on the FTNT tie; sorting on 4-dp-rounded scores (swapped 3 pairs).
- **Same-symbol gaps:** 35 symbols have >1 event; minimum gaps FTNT 0 ms and HUM 0 ms (same millisecond, ordered by file), then DDOG 60,045, APP 120,005, SLV 240,002, KLAC 360,002 ms.

### A5. The third ARKG close (condition 11)
Three ARKG rows closed in the window: the real close (writes, `:4435`), its twin `…20py79d_twin` (excluded), and a shadow (separate routine, no write). The `[11.4C.1][BLOCKED]` line (`:207`) fires only for a non-`vts` caller and is not involved. Had the shadow written, ARKG would read 0.19949, not 0.3512; the live value is 0.3512, consistent with the code.

### A6. The JSON ledger is the close substrate — and it is fragile (objective 4/5)
`logTrade` (`vts-service.ts:427-443`) does a non-atomic read → parse → push → rewrite of the whole day file. A parse failure silently resets to `[]` and **overwrites the day**; two interleaved calls can drop one write; the file is dated by WRITE time, not event time. **In the exactness window no loss occurred** (chain 181 = summary 181). This is a durability risk for any restore that depends on the ledger, named in B4 and proposed (not built) in B5.

### A7. Deployed vs ref
The only aggregator difference between serving `dffd30c0e` and the ref is `99c1c5fe7` (`getRankedPairs` display friction) — it does not touch the map, the composite or the sort. The harness runs against the ref.

### A8. Dependency — `#1024` follow-up 2 (CC-A)
`RUNNING_ISSUES` now homes B-SYMBOL-CLASS-IDENTITY follow-up 2 (class-keyed telemetry store and ideal-pool read) at SPRINT row 19, after that row's deploy and before its Step 11. **This proof is of today's ticker-keyed shape; it must be re-run against the class-keyed shape once that lands.** The harness is written so the re-run is a fixture refresh, not a rewrite (B1).

### A9. Pre-boot summary nuance (found while designing the T−25h control)
`pairCount` is `this.pairTelemetry.size` (`:1570`) and the only flush is at boot (`:1678`); old entries are pruned per symbol only on that symbol's next write (`:219`). So a process up for more than 24h carries symbols the ranking has already windowed out, and **its summary counts them**; a restore that replays only `[T−24h, T]` would not. The ranking is unaffected (read-filtered at `:934`/`:1320`). Named in B4; reproduced, not fixed.

### A10. Observation — `successRate` arithmetic (symptom only)
`:253-255` counts prior entries whose running `successRate > 0.5`, plus this write's success — not prior successes. It is not a ranking input. **No cause is claimed**; its history and intent have not been read. DISPOSITION: folded into this batch — the harness reproduces it as-is, and the provenance read is a Step-3 item before it is called anything.

---

## PART B — THE PLAN (each item points back to its finding)

**B1. The harness — one vitest file, CI-runnable** (← A2, A4, A8; objectives 2, 3)
`server/tests/unit/kd121-telemetry-replay.test.ts` builds `new TelemetryAggregatorService()` (the existing unit-test pattern, `server/tests/unit/telemetry-aggregator.test.ts:15`), feeds committed fixtures through `recordPairTelemetry` with `vi.setSystemTime(eventTime)` before each write — **the clock mechanism; no runtime file is edited** (objective 6) — and asserts against committed snapshots. Fixtures: `server/tests/fixtures/kd121/events.json` (the chain) and `snapshots/*.json` (ranked + summary). Assertions:
1. **monotonicity** — event times non-decreasing; equal times keep fixture order;
2. **exactness** — per snapshot, `getRankedPairs` set, order and score at full precision equal the snapshot; `getTopPairs` equals it minus the `|s−0.5|<0.001` and `(0, 0.001]` bands;
3. **chain** — `pairCount` and `totalSamples` equal the snapshot's summary; per-symbol `sampleCount` and `successRate` recorded;
4. **`lastUpdated` per-writer signed band** — opens `[0, +500] ms`, closes `[0, +2,000] ms` from the durable time (tolerance applies to this comparison only);
5. **T−25h prune control** — a synthetic symbol with one event at T−25h is ABSENT from `getTopPairs`/`getRankedPairs` and PRESENT in `pairCount` (A9); if either half differs, the control has failed.

**B2. Mutations, pre-registered** (← A4, A2; condition 3, objective 3). Each MUST fail; the field expected to differ is fixed now:
| # | mutation | inserted | field pre-registered to differ |
|---|---|---|---|
| M1 | class flip: POPCAT open `crypto_spot` → `xstock_spot` | in place | POPCAT's `assetClass` in the ranked output, and the per-class counts (crypto 8→7, xStock +1) |
| M2 | epoch: one real pre-boot close (a symbol absent from the post-boot set) | at its true ascending position | the ranked SET (one extra symbol) and `totalSamples` +1 |
| M3 | open↔close: one winning crypto close relabelled as an open (open writes `success = profit > 0`, `:6171`; the close writes `netPnl > 0`, `:4442`) | at the open's time | that symbol's `successRate` |
A mutation that passes is recorded as a finding (the proof does not discriminate on that axis), never as a pass.

**B3. The staging extractor** (← A3, A6; objective 1, condition 1, 8). `scripts/analysis/kd121_replay_extract.py` + `kd121_replay_extract.sql`, read-only (`dt-sql` stdin, the JSON files read in place). It emits the event chain for any `[start, T]` (boot or T−24h), skipping never-filled, twins and shadows, keyed by `signal.id`; joins the archive by `trade_id` for coverage; and writes the fixture B1 consumes. Committed with its SQL.

**B4. The objective-4 table — every `recordPairTelemetry` input** (← A2, A4, A6, A9; condition 7). Three states: RECONSTRUCTABLE (durable source) · NOT RECONSTRUCTABLE · **ABSENT AT WRITE AND DEFAULTED (with the default)**.
| input | open (`:6164`) | close (`:4435`) | state |
|---|---|---|---|
| assetClass | `vts_open_trades.asset_class` | JSON `assetClass` | reconstructable |
| finalScore | — | — | **absent at write, defaulted to 0** (`?? 0`, `#558` A2) |
| hybridScore / regimeWeight / predictiveConfidence | open row | JSON top level | reconstructable; a durable NULL replays as `undefined` → defaults 0 / 0 / 0.5 (`:246-249`) |
| success | `profit > 0` at signal time | `netPnl > 0` | reconstructable (close: JSON P/L) |
| event time (`lastUpdated`) | `opened_at` +94…+102 ms | `exitTime` +247…+1,435 ms | **NOT RECONSTRUCTABLE exactly** — the write-time clock is not stored; ordering holds within the measured bands |
| within-millisecond order across files | — | JSON file order | reconstructable within one file; **not across the DB/JSON boundary** if an open and a close share a millisecond (none in window) |
| volZ / trendZ | not stored | not written | **NOT RECONSTRUCTABLE** — not composite inputs, so ranking is unaffected |
| pool, regime, signalType, strategy, pattern | open row | JSON | reconstructable (Step 3 confirms each column) |
| ledger durability | — | `logTrade` non-atomic | **risk**: a parse failure erases the day (A6) |
| long-run summary | — | — | a `[T−24h,T]` restore's `pairCount` differs from a >24h process (A9) |
| BTC (benchmark) | — | — | set equality held on all three snapshots; whether BTC is ever excluded upstream is **NOT RE-READ** |

**B5. Capture proposals — typed and stamped, for Kyle, no home taken** (← B4; objective 5). Proposed only for the NOT RECONSTRUCTABLE rows that would matter to a restore: (a) the telemetry write time (`timestamptz`, stamped class/source/build/session) — needed only if `lastUpdated` must be exact; (b) an atomic, append-only close ledger replacing the read-rewrite JSON (the durability risk); `volZ`/`trendZ` need nothing because they do not rank. Rows 103 and 123 are related contracts, not homes. **Placement waits for Kyle's list.**

**B6. Pre-registered levels** (← A3, A4; condition 9). Written before the Step-7 re-run:
- **Coverage:** PROCEED at ≥ 99.0% of filled, non-shadow, non-twin closes keyed to an archive row AND to a JSON record carrying all three score fields; any close below that, or any missing score field, is a **named finding** with its rows listed.
- **Exactness:** PROCEED only if every snapshot in the set matches on set, order and full-precision score, and the summary matches on `pairCount` and `totalSamples`. **One mismatch is a finding, not a partial pass.**
- **Mutations:** all three fail on their pre-registered field.

**B7. Empty-map control** (← A2; condition 10). Read `/api/telemetry/summary` and `/api/pairs/ranked` after the next restart (the B-PRICE-FEED-COVERAGE deploy slot, 22:15–23:48Z) **before the new process's first VTS write**: expect `pairCount` 0, `totalSamples` 0, ranked empty; Δ = the time from boot to the first `[VTS]` close or crypto open in the log. **Fallback** if no restart happens before Step 7: the next restart of any origin, same read.

**B8. The snapshot set — one process start** (condition 4). The exactness set (snap1-3) all lie inside restart 719. **No `DEPLOY_WINDOWS` row is filed at Step 2**, because nothing is being observed that a deploy could spoil: the existing set is complete, and the empty-map control *wants* a restart (a second one before the read only recreates the same empty state). The Step-7 re-collection will file its own `open` row when it starts.

---

## PART C — RECORDS

- **Steps 6 and 7, judged:** nothing deploys — the diff is the harness, its fixtures, the extractor and governance documents (objective 6, checked by path list at Step 4); **Step 6 is N/A**. Step 7 runs the harness in CI and the extractor on staging, re-collects a fresh snapshot set, and views the ranking on the **Analytics page** (`/analytics`, which hosts the ranked list via `top-batch.tsx` and the benchmark list) in Claude-in-Chrome. The Analytics page is neither the main Dashboard nor an AI page; the summary's host is the Goals Engine diagnostics tab (`/goals-engine`).
- **UNAUDITED:** none — every plan item cites a Part A finding.
- **NOT RE-READ (load-bearing, not sent to a reader):** (1) "the signal-time `tradeRecord` score fields equal the saved open row" — supported by 6 opens across three exact snapshots, not by a reader; (2) "shadow closes never write" — code-read; on rows it is supported only by chain 181 = summary 181; whether shadow closes appear in the JSON at all is not re-read; (3) the BTC row in B4; (4) the method-rename gap in A2.
- **Governance gaps folded into Step 10:** System Impact Map §7.6 (post-restart empty map, composite formula, A9); System Manual §10 (formula, real inputs, deleted aggregates); `bridge/canonical/` silence on restart.
- **Dependency:** `#1024` follow-up 2 (A8) — re-run owed after it lands.

## Plain-language summary
The audit confirms the ranking can be rebuilt from records we already keep: three live snapshots, 134 to 141 pairs each, were reproduced exactly in order and score, and every filled VTS close in the last day has its saved outcome. What cannot be rebuilt exactly is the precise moment each ranking entry was written (we know it to within about a second and a half), and two side numbers nobody ranks on. The one real risk found is that the file holding closed VTS trades is rewritten whole each time, so a single bad read could wipe a day. The plan turns the one-off replay into a permanent test that runs in CI, adds three deliberate corruptions that must break it, and lists the missing pieces as proposals for Kyle.
