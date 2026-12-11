# B-VTS-REPLAY-GAPS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture (as declared in the scope, `B_VTS_REPLAY_GAPS_SCOPE.md` r2)
owner: CC-A (OLD Claude) · issues `#1265`, `#1266` · plan: `SPRINT_TO_LIVE_PLAN.md` "CC-A list" row 4, `MASTER_PLAN.md` OLD Claude item 5
code read at: `origin/migration/aws-supabase` = `4233818da98e71812f2e59e6277fb5e0eacee243`. The audit aids ran at `a8e547c27a4d96c496de779ba3ec53a6d89791af`; `git diff --stat a8e547c27 4233818da` over every file this batch touches (the twelve in §2.1, plus `vts-trade-persistence.ts`, `analytics.tsx`, the replay-core unit test, the three `scripts/b-new-3x` readers and `exit-refusal-tally.ts`) shows no change except `1-system-manual/DEPLOY_WINDOWS.jsonl`, so every `path:line` below holds at both refs.
staging reads: `dt-sql` (read-only role `dt_reader`) and the staging app logs, 2026-12-11. Each number names its population.
Step-1 ruling carried in: Langston, Discord `1580746242445811870` — PROCEED on OBJ-1, 2, 3, 5 with five conditions; OBJ-4's interval-rule change held; OBJ-6 folded into OBJ-1.

---

## 0. PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED (scope r2) | NOW | REASON |
|---|---|---|---|
| D1 | `admitted_breakeven` 30,749 and `unreplayable_real_rejected` 27,857 rows; table 59,058 rows; "about 58,600" rows to re-score (§1.1, OBJ-3) | re-scorable rows **57,878**; table **59,091** rows (oldest `evaluated_at` 09-11 06:53Z); a second read at about 02:20Z gave 59,101 (30,749 breakeven, 27,857 real-rejected, 495 pending), as the table grows each night | re-read 2026-12-11 after another night's run; the scope's figure summed both labels without removing the 728 legacy rows that join no trade (§3.3) |
| D2 | §6.1: crypto ablation ids do not join `vts_open_trades` (0 of 420) | crypto rows **do** join, by a time key: the ablation id is the signal id `vsig_…<ms>`, the trade id embeds its own `<ms>`, and the signal's ms lies within 5 s before the trade's. **50,854 of 50,864** crypto `breakeven`+`rr` rows have exactly one candidate trade | the 0-of-420 test joined on the literal id; root cause is the emit passing `signal.id` instead of the trade id (`vts-runner.ts:3119`, finding F3) |
| D3 | §6.2: the archive covers about 84 % of crypto and 65 % of xStock closes | result coverage of the rows to re-score: crypto `breakeven` **84.5 %**, crypto `rr` **97.7 %** from the trade files; xStock `breakeven` **78.8 %**, xStock `rr` **96.9 %** from `exit_decision_archive` | the scope measured closes; this measures the rows OBJ-3 actually re-scores, per store (§3.4) |
| D4 | §1.1: matched DB rows are scored breakeven | **100 %** of DB-matched rows are `admitted_breakeven`; across the table, **0** rows are won or lost | same mechanism, now counted over the whole table (§3.2) |
| D5 | OBJ-4 cites `eval-cycle.ts:1401-1427` | the file is `server/asset_classes/xstock_spot/eval-cycle.ts`; the skip branch is `:1401-1402` inside the collect block `:1391-1424` | path was wrong in the scope |
| D6 | OBJ-4: three skip sites (`eval-cycle`, `signal-orchestrator.ts:1990-1991`, `vts-runner.ts:2979`) | **six** skip points across the three files, one of them silent (§3.6) | a census, not a path trace, found the config-null branches and the too-short-series branch |
| D7 | `#1266`: 5 of 3,182 xStock VTS trades skipped | **not re-measured as a count:** the error stream back to ~11-11 holds **0** skip lines and the out stream holds 0 `CORRELATION-COLLECT` lines, but no positive control exists for the skip line, so this is "not shown", not "absent" (§3.6) | the instrument cannot be proven able to speak; OBJ-4's durable counter is what will answer it |

---

## 1. The six sources read

| # | source | read |
|---|---|---|
| 1 | **Code** at the ref | `server/scripts/replay-ablation.ts` (whole), `server/services/factor-replay-core.ts` (whole), `server/services/factor-ablation-emitter.ts`, `server/services/vts-runner.ts` (emit `:3097-3125`, correlation `:2965-3005`, archive write `:3409`, `:4355`, close persist `:4492-4499`, holds `:961`, `:1376`), `server/services/signal-orchestrator.ts:1975-2017`, `server/asset_classes/xstock_spot/eval-cycle.ts:1385-1425`, `server/core/metrics/pair-correlation.ts:134-200`, `server/services/vts-trade-persistence.ts:191-215`, `:258`, `shared/schema.ts:661-720`, `server/services/exit-refusal-tally.ts`, `server/services/market-context-engine.ts:793-870`, `scripts/b-new-33-factor-backtest.ts`, the replay-core unit test |
| 2 | **Logs + database** | `module_constants` (ablation, lifecycle, pair-correlation rows), `regime_factor_alternates`, `vts_open_trades`, `exit_decision_archive`, the trade files under the VTS data directory (254 files), `/var/log/dawntrader/replay-ablation.log`, the root crontab, the error stream back to ~11-11 and the out stream back to 12-01 |
| 3 | **System Impact Map** | B67.0 block `:2162-2204`, the xStock emit line `:2178`, the B76 amendment `:2120`, the shadow-trade layer `:98` |
| 4 | **System Manual** | `:12233-12252` (Factor Calibration panel; replay line `:12252`), `:12919-12926`, `:12654` |
| 5 | **Batch reports + ledger** | `BATCH_CATALOG.md` `:199`, `:200`, `:208-211`, `:235`, `:239`, `:246-249`, `:1766-1770`; `RUNNING_ISSUES.md` `#1265` (`:11946`), `#1266`, `#596`, `#599`; the B-NEW-33 scope and the B67.0 commits |
| 6 | **`bridge/canonical/`** | consulted; **no coverage** of the ablation framework, the replay or the pair-correlation factor — all three postdate the corpus. Original intent is read instead from the introducing commits: `105d2b535` (B67.0 framework), `3d1a1e7f`/`5e1031a6`/`33df2380` (replay wired, SIM `:2266`), `892da2f27` (B-NEW-33 core extraction), `bd76492b4` |

**Provenance in one paragraph.** B67.0 built the replay to "join ablation rows to closed trades, record realized outcomes" (System Manual `:12252`). Its first version read the trade files and joined on the signal id, which is why `persistRealPriceTrade` was made to carry `originalSignalId` (SIM `:2266`). B-NEW-33 then moved the canonical source to `vts_open_trades WHERE closed=true` (cutoff `2026-05-11`, `factor-replay-core.ts:69`) and matched on (class, symbol, strategy, ±5 min) instead of the id. **The DB copy was never given the result**: `vts_open_trades.context` is written only by the INSERT at `vts-trade-persistence.ts:191-215`, and `markOpenTradeClosed` (`:258`) sets the closed flag and time without a result. So the move to the DB made every match a zero-profit breakeven — not a design choice anyone approved, but a lost field. The ledger holds no decision that the replay should score breakeven or should give up on open trades (searched `RUNNING_ISSUES`, `BATCH_CATALOG` and the completion reports for `replay-ablation`, `factor-replay-core`, `unreplayable_real_rejected`, `admitted_breakeven`); `#1265` is the only entry and it records the defect.

---

## 2. Entry points and census (§9.5(a), (a-ii))

### 2.1 Entry points, enumerated first, repo-wide

| entry | what it does to `regime_factor_alternates` | evidence |
|---|---|---|
| root crontab `0 4 * * *` → `npm run b67:replay-ablation` | reads pending rows, writes `replay_completed_at`/`replay_outcome`, **deletes** rows older than the retention | crontab on staging; `replay-ablation.ts:84` `runReplayAblation`; VTS pass `:160-270`; delete `:264` |
| the app process (PM2 `dawntrader`) → `emitAblationRecord` | **inserts** one row per VTS trade / active signal | `factor-ablation-emitter.ts:162`, reached from `server/index.ts:990` → `vts-runner.ts:293`; callers at `vts-runner.ts:3119`, `signal-orchestrator.ts` (active path), `eval-cycle.ts:1389-1424` |
| `scripts/b-new-33-factor-backtest.ts` (manual CLI) | **updates** `replay_outcome` for a window, own `buildVtsTradeIndex(30)` | `:161` UPDATE; no cron, no systemd unit |
| `drift-dashboard-aggregator.ts` | **reads** only (`:550-560`, `:1376`) | census raw-SQL hits |
| `scripts/b-new-33-parity-check.ts`, `b-new-36-cohort-diagnostic.ts:121-135`, `b-new-37-inversion-forensics.ts:120-126` | **read** only, manual | census raw-SQL hits |

**Exactly one deleter**: `replay-ablation.ts:264` (census over drizzle and raw SQL found no other `DELETE` on the table; `scripts/` checked by hand, §7). **Three writers of the outcome columns** — the cron's VTS pass, the cron's active pass, and the b-new-33 CLI — and **no mutual exclusion among them**: a grep for `pg_advisory`, `FOR UPDATE` and `.transaction(` over the four writer files (`replay-ablation.ts`, `factor-replay-core.ts`, `factor-ablation-emitter.ts`, `scripts/b-new-33-factor-backtest.ts`) returns 0 in each. Control: the same grep over `server/` returns `cron-occurrence-runner.ts`, `xstock-bar-availability.ts` and `storage.ts`, so the pattern can match. This covers those four files only, not every query that could touch the table. The active pass (`replay-ablation.ts:134-155`) writes only `unreplayable_active_no_signal_id_join`, because `closed_trades` carries no signal id. The table held **0** rows with that label at the 02:20Z read, and this batch does not change it. P-2.5's `admitted_%` filter also keeps such rows out of the calibration win rate. Today they do not overlap because the CLI is run by hand. OBJ-3 adds a fourth writer, so the plan adds the lock (P-3.2).

### 2.2 State the replay writes, and who reads it (deletion-time census)

| state written | readers | effect of this batch |
|---|---|---|
| `replay_completed_at` (null = pending; there is no status column — measured: 495 null, 58,606 set) | the replay's own pending select (`replay-ablation.ts:103`, `:134`, `:193`); aggregator `computeFactorCalibration` (`:1378`) and `computeAblationComparison` | unchanged meaning; new terminal labels (P-1.3) also set it |
| `replay_outcome` JSON (written at `factor-replay-core.ts:302-319`: `outcome`, `pnl_usd`, `exit_reason`, `source`, `notes`, entry context) | aggregator `computeAblationComparison` (`:540-558`, CASE on `outcome` prefix and `notes`); aggregator `computeFactorCalibration` (`:1374-1375`, `pnl_usd` and `outcome`); `scripts/b-new-33-parity-check.ts`, `b-new-36`, `b-new-37` and the CLI's report read `outcome` only. `analytics.tsx` reads none of it directly — it renders the two aggregator responses (`:2420-2426`, `:2525-2540`) | values change from breakeven-only to won/lost/breakeven; `pnl_usd` renamed (P-2.3); the calibration population is narrowed (P-2.5, F9) |
| deleted rows | none — a deleted row has no reader | unchanged |

Rule-18 candidates found while reading (both write nothing, read by nothing): a duplicate `classifyTradeOutcome` (`replay-ablation.ts:285-308`) and `AblationOutcome` type (`:313-319`). Census: `classifyTradeOutcome` has 9 uses in 2 files, all resolving to `factor-replay-core.ts:281`; the `replay-ablation.ts` copy is unexported and uncalled. Deleted in P-6.

---

## 3. Audit findings

### 3.1 F1 — an open trade's row is labelled real-rejected on its first night (OBJ-1)

The VTS pass selects up to 5,000 pending rows (`replay-ablation.ts:160-170`) and, for each, calls `findMatchingTrade` against an index of **closed** trades only (`buildVtsTradeIndex(14)`, `factor-replay-core.ts:96-147`; DB loader `:164` reads `closed = true`). A row emitted at trade open is checked that night; the trade is still open (hold up to 7 d, `vts-runner.ts:1376`; shadow 48 h, `:961`), no closed trade matches, and `buildUnmatchedReplayOutcome` writes the terminal `unreplayable_real_rejected`. Nothing re-selects a terminal row.
**Measured** (`q_b1nt.sql`, rows by label × whether the joined trade's close came before the row's `replayed_at`): in the last 7 days every crypto `rr` row (1,590) and every xStock `rr` row (545) was finalized while its trade was still open; older rows the same (crypto 23,056, xStock 2,666). That is the known positive OBJ-1 proof (b) needs.
**Hold bound for the age limit:** longest hold seen — crypto open 6.27 d / closed 7.00 d; xStock open 6.46 d / closed 7.01 d (`vts_open_trades`, non-twin, all rows).

### 3.2 F2 — every DB match is a zero-profit breakeven (OBJ-2)

`computeReplayOutcomeFromTrade` (`factor-replay-core.ts:294`) reads `Number(trade.netProfit ?? 0)`; the DB loader (`:164`) builds `netProfit` from `context`, which never holds it (F-provenance above), so it is `null`, becomes `0`, and `classifyTradeOutcome(0)` returns breakeven. `exitReason` falls back to `'unknown'` the same way.
**Measured:** of trades closed in the last 3 days, **0 of 3,163** non-twin trades carry any result key in `context`. Table-wide: crypto 25,250 `breakeven` / 24,646 `rr`; xStock 5,499 `breakeven` (4,820 + 679 legacy) / 3,211 `rr` (3,162 + 49); **0 won, 0 lost**. Last run's own counters: pending 744 → matched 449 (all breakeven) / unmatched 295.
**Units (condition 1):** `classifyTradeOutcome` bands at ±0.005 as a FRACTION (`:281-291`); the trade files carry `netProfit` as a fraction; `exit_decision_archive.pnl_pct` is a PERCENT (`vts-runner.ts:4355` writes `(netPnl * 100).toFixed(2)`, row written at `:3409`). The field `pnl_usd` holds the fraction — its name is wrong. `shared/schema.ts:661-720` has no money column on this table.

### 3.3 F3 — the crypto emit uses the signal id, not the trade id

`vts-runner.ts:3119` passes `{ kind: 'vts_trade', vtsTradeId: signal.id }`; the trade id is built at `:3097` (format at `:2397`). xStock already passes the real trade id (`eval-cycle.ts:1389-1424`). The comment at `:4492-4499` ("matches the vts_trade_id stored on ablation rows at emit time") is wrong for crypto since the DB became the trade source. **Join measured** (`q_obj3.sql`): crypto by time key (signal ms within 5 s before the trade-id ms) — **50,854 of 50,864** rows have exactly one candidate, 10 have two; xStock by id. All `breakeven`/`rr` rows join a trade **except 728 legacy rows** (pre-id era). So "real rejected" is a mislabel for every `vts_trade` row that joins: a real trade existed.

### 3.4 F4 — where the result actually lives, per class (OBJ-2 store choice, open item 2)

| store | unit | crypto coverage of rows to re-score | xStock coverage | retention |
|---|---|---|---|---|
| trade files (`netProfit`, `exitReason`, `resultType`) | fraction | `breakeven` 2,141 of 2,534 trades (84.5 %, 21,330 rows); `rr` 2,413 of 2,470 (97.7 %, 24,078 rows) | not the xStock store (different id form, §6.2 of scope) | files on disk, 254 files; index window hard-coded 14 d |
| `exit_decision_archive` (`pnl_pct`, `exit_reason`) | percent | crypto `breakeven` 6,904, `rr` 6,170 rows have an archive value | `breakeven` 3,796 (78.8 %), `rr` 3,065 (96.9 %) | `hot_retention_days` = **30** on `captured_at`; spans 11-01 → 12-11, 10,483 rows |
| `vts_open_trades` | — | **no result** (F2) | **no result** | `closed_gc_retention_days` = 365 |

**Agreement where both stores hold a trade** (`cov3.py`): 6,554 trades agree within 0.00005 (fraction); 2 flip band (archive rounding to 2 dp at the ±0.5 % edge); the archive adds **0** trades the files lack for crypto.
**Why trades have no result** (no-result split, files): crypto open 32 / never filled 417 / unpriced 1; xStock open 28 / never filled 1,084 / unpriced 9. "Never filled" is a maker entry that expired unfilled — a real terminal state, not missing data.

### 3.5 F5 — `?? 90` on a DB-governed setting (OBJ-5)

`replay-ablation.ts:258-266`: `getConstant(..., 'b67_0_alternates_retention_days') ?? 90`. Live value 90 (`module_constants`). The emitter has the same shape the other way: `persistRecord` skips only when `b67_0_ablation_emit_enabled === false`, so a missing row reads as enabled (`factor-ablation-emitter.ts`, finding F8).

### 3.6 F6 — correlation skips: six points, none durable (OBJ-4)

| # | site | today | |
|---|---|---|---|
| S1 | `eval-cycle.ts:1401-1402` xStock `'skip' in inputs` | `console.warn('[B-XSTOCK-CORRELATION-COLLECT][SKIP] …')` | the `#1266` case |
| S2 | `eval-cycle.ts` catch `:1420` | `[ERROR]` line — real errors | not a skip; counted separately |
| S3 | `vts-runner.ts:2974-2976` config null | `console.warn('[B68.3][vts-runner] pair correlation config null …')` | |
| S4 | `vts-runner.ts:2977` series shorter than `minSamples` | **silent — no log at all** | |
| S5 | `vts-runner.ts:2980` `'skip' in inputs` → `throw`, caught `:2997-3001` | logged as `console.error('… emit failed')` — **a skip reported as an error** | |
| S6 | `signal-orchestrator.ts:1988` too-short series (silent), `:1991` skip → throw → catch `~:2005-2016` (`… emit failed`), `:2017` config null | same three shapes as the VTS runner | |

The skip reason is produced in exactly one place: `resolveCorrelationInputs` (`pair-correlation.ts:166-169`) returns `{ skip }` only for xStock when the inferred interval is not 15 or 60 minutes. **Log read:** 0 lines matching any of the S1/S3/S5/S6 strings in the error stream (content back to ~11-11) and 0 `CORRELATION-COLLECT` lines in the out stream; 6 `[B68.3][correlation]` lines in one out file. **No positive control exists** — no skip line is known to have been written in that window — so this is "not shown", not "absent" (D7).
**Not a skip gap (withdrawn, §9.4 #5):** xStock trades opened 12-04 → 12-11 lack an ablation record for 3,362 of 4,748; the 2-day split shows all of them are shadow trades (`shadow_xstock_spot_…`, `context.shadow = true`, 1,276) or twin trades (`mtTwin`, 189), and **583 of 583** filled non-shadow, non-twin xStock trades have a record. Shadows and twins are excluded from the learning feed by design (SIM `:98`, `VTS_OPEN_TRADES_EXCLUDE_SHADOW`).
**Counter model:** `exit-refusal-tally.ts` is a per-position in-memory tally with no alert (by design, `#679`). In memory is not durable — a restart empties it — so OBJ-4 needs a different sink (P-4.2).

### 3.7 F7 — the held interval rule: does the xStock factor feed a trading decision? (open item 4)

**No.** `module_constants` `pair_correlation.b68_3_apply_factor` is `false` for `xstock_spot` (and `true` for `*`, i.e. crypto). The orchestrator multiplies the factor into confidence only when `applyFactor` is true (`signal-orchestrator.ts` the `if (pairCorrelationConfig.applyFactor) modulatedConfChain *= result.factor` line); the xStock VTS path records with `factor_applied = false` (`eval-cycle.ts` comment above `:1395`). So changing the interval rule today is an observation-path change. **Recommendation: keep it held anyway** — the measured gap is 5 of 3,182 and the count is not yet trustworthy (D7); OBJ-4's durable counter supplies the real population first, and the rule becomes decision-bearing the day `apply_factor` is flipped for xStock, which is a Phase-25 call that should carry the rule change with it under the edge-finding method. Recorded on `#1266`.

### 3.8 F8 — other things found

| finding | disposition |
|---|---|
| emitter: missing `b67_0_ablation_emit_enabled` row reads as enabled (F5) | **folded into this batch** (P-5.2) — same rule-15 class as OBJ-5, same file family, one line |
| `admitted_*` counterfactual fields: written by no current path, read by aggregator `:550-558` (`pnlDeltaUsd`, `notes`) and rendered through its response at `analytics.tsx:2535-2536`; `q_alt.sql` shows crypto 50,156 and xStock 8,935 rows true/true (no alternate ever flips admission) | **no work — withdrawn**: latent, wrong number nowhere today; cited on `#1265` |
| `analytics.tsx:2502` text describes the replay as JSONL-only | **folded** (P-6) — one stale sentence on a page this batch's numbers feed; not the main Dashboard or AI pages |
| stale headers `replay-ablation.ts:40-57`, `factor-replay-core.ts:38`, `vts-runner.ts:4492-4499` | **folded** (P-6) |
| duplicate `classifyTradeOutcome` + `AblationOutcome` in `replay-ablation.ts` | **folded** (P-6, rule 18; `DELETED_COMPONENTS_LOG.md` row) |
| xStock shadow/twin trades carry no ablation record | **no work — withdrawn**, by design (SIM `:98`) |
| `docs/database-map/tables/vts_open_trades.md` does not exist although the table is live | **no work in this batch** — the map regenerates weekly and lists only tables its catalog read resolves; reported to CC-INFRA (owner of the map's drift alert) in one line, no slot asked |

---

### 3.9 F9 — the Factor Calibration win rate counts unreplayable rows as losses (OBJ-2)

`computeFactorCalibration` (`drift-dashboard-aggregator.ts:1370-1400`) takes every row with `replay_completed_at` set and no filter on the outcome; `bucketWinRate` (`:1323-1333`) counts `admitted_won` over all of them. So each `unreplayable_*` row sits in the denominator as a non-win.
**Measured (crypto, last 30 days, the query's own filters):** 7,302 `admitted_breakeven` + 4,436 `unreplayable_real_rejected` = 11,738 rows; 4,436 of 11,738 (37.8 %) have no result. Today the panel's win rate is 0 % everywhere anyway (F2). Once OBJ-2 lands, the unreplayable rows would push every win rate down by that share.
**Provenance:** the query came in with the panel at `a98ce7ff4` (B67, 2026-04-30), whose message describes it as a per-trade tertile win rate. The `unreplayable_real_rejected` label was already in the code: it first appears at `105d2b535` (B67.0, 2026-04-28). The commit message does not mention unreplayable rows, and no later commit chose to keep them. The later `scripts/b-new-33`, `b-new-37` readers filter to `admitted_won|lost|breakeven`. So I read the narrower population as the intent, but this is an unaddressed choice, not a proven defect. **Put to Langston.**
**Disposition: folded (P-2.5)** — OBJ-2's UI proof reads this panel, so the batch depends on it.

## 4. Answers to scope §6 and Langston's five conditions

| item | answer |
|---|---|
| §6.1 open vs no trade | **Identity first, not the ±5 min key.** xStock: by trade id. Crypto new rows: by trade id after F3's fix. Crypto legacy rows: by the time key (50,854 of 50,864 unique). A row whose trade is open stays pending; a row with no trade at all is `unreplayable_no_trade`. The key-only test Langston suggested would also work for most rows, but F-REVIEWER lead 2 (a different closed trade on the same key within 5 min) is real for a busy symbol, and identity removes it. |
| §6.2 store coverage | §3.4. Crypto: trade files first, archive second. xStock: archive. Both measured per class. |
| §6.3 archive retention | `hot_retention_days` = 30, read from `module_constants`, applied on `captured_at`. |
| §6.4 does the xStock factor feed trading | No (F7). Interval rule stays held. |
| §6.5 unit + `pnl_usd` (condition 1) | Fraction throughout. Files are fraction; archive is percent ÷ 100 at the read. `pnl_usd` is renamed `pnl_fraction` in new writes and in OBJ-3's re-score; every reader is moved in the same commit. There is one reader: `computeFactorCalibration` (`drift-dashboard-aggregator.ts:1374`) reads it as `pnlUsd` with `COALESCE(..., 0)` — a second null-as-zero — and averages it into `avgPnlUsd` (`:1331`). The client declares `avgPnlUsd` (`analytics.tsx:2254`) and renders it nowhere, so no screen shows this value as money or as a percent today. P-2.3 renames it to `avgPnlFraction` end to end and drops the `COALESCE`; P-2.5 means a missing value no longer reaches the average. |
| §6.6 result unavailable (condition 2) | **Terminal**, labelled `unreplayable_result_unavailable`. Retrying cannot help: neither store gains a result later. Expected size: crypto ≈ 2.3 % of `rr`-type rows and 15.5 % of `breakeven`-type rows on the re-score; going forward, the trades with neither a file result nor an archive row — measured at Step 7, bound stated as ≤ 20 % of a night's matched rows, alerting above it. |
| §6.7 OBJ-3 route (condition 3) | **Direct reviewed write**, not the re-queue. The re-queue would need ≈ 12 nightly passes (57,878 ÷ 5,000) while the archive's 30-day window and the 90-day delete both eat rows; the archive already covers only 11-01 onward. The direct write uses the same core functions, one transaction per batch of 1,000, under the shared advisory lock. Selection = write count is asserted inside the script. |
| §6.8 census | §2. |
| condition 4 (age bound) | `ablation_framework.b67_0_open_trade_wait_days`, seeded **10** (hold max 7.01 d + 3 d margin), migration + rollback in git; missing ⇒ refuse with alert, like OBJ-5. |
| condition 5 (two-window proof) | §6 below, query committed with the Step-7 evidence. |

---

## 5. Implementation plan (each item → its finding)

**P-1 — OBJ-1: wait for the close (F1, F3)**
- P-1.1 Change the crypto emit at `vts-runner.ts:3119` to pass the trade id built at `:3097`. (F3)
- P-1.2 Matcher: identity first. New `findTradeByIdentity` in `factor-replay-core.ts` — id for xStock and for new crypto rows, time key for legacy crypto rows; returns `{ state: 'closed' | 'open' | 'none' | 'ambiguous', trade }`. The open state reads `vts_open_trades WHERE closed = false` (shadow excluded by the existing predicate). (F1, F3)
- P-1.3 Labels: `open` → stays `pending`; `open` and older than `b67_0_open_trade_wait_days` → `unreplayable_trade_open_past_bound`; `none` → `unreplayable_no_trade`; `ambiguous` (the 10) → `unreplayable_ambiguous_trade`; legacy unjoinable (728) → `unreplayable_legacy_no_id`. `unreplayable_real_rejected` stops being written for `vts_trade` rows. (F1, F3)
- P-1.4 The constant (condition 4): migration + rollback, `MANIFEST.txt`, refuse-with-alert when missing. (F5 rule)

**P-2 — OBJ-2: read the real result (F2, F4)**
- P-2.1 Result precedence: trade-file `netProfit` (fraction) → `exit_decision_archive.pnl_pct / 100` → `never_filled` (terminal `unreplayable_never_filled`) → `unreplayable_result_unavailable`. The DB row is used for identity and open state only. (F2, F4)
- P-2.2 Remove `?? 0` on profit and `'unknown'` on exit reason; a missing value is a state, not a default. (F2)
- P-2.3 `pnl_usd` → `pnl_fraction` in the writer; the one reader (`drift-dashboard-aggregator.ts:1374`, its `COALESCE(..., 0)` removed), `RawCalibrationRow.pnlUsd`, `TertileBucket.avgPnlUsd` and the client type `analytics.tsx:2254` renamed to the fraction name in the same commit. (F2, condition 1)
- P-2.4 Trade-file index: keyed by trade id, window from the oldest pending row rather than the hard-coded 14 d, capped by the files present. (F4)
- P-2.5 `computeFactorCalibration` counts only rows with a result: add `replay_outcome->>'outcome' LIKE 'admitted_%'` to its population, so an unreplayable row no longer counts as a loss in the tertile win rates. (F9) **For Langston: this changes what the Factor Calibration panel shows; it is folded because OBJ-2's UI proof reads that panel.**

**P-3 — OBJ-3: re-score the existing rows (F1-F4)**
- P-3.1 `server/scripts/replay-rescore.ts` (inside the TypeScript program, so tsc and the tests cover it): selects `vts_trade` rows labelled `admitted_breakeven` with `source = db` or `unreplayable_real_rejected`, runs P-1.2 + P-2.1, writes in batches of 1,000 per transaction, asserts written = selected, prints before/after counts per label and class. `--dry-run` default; `--apply` required to write.
- P-3.2 A shared advisory lock (`pg_try_advisory_lock` on one named key) taken by the cron's VTS and active passes, the re-score, and `scripts/b-new-33-factor-backtest.ts`; a second holder refuses and exits non-zero. (§2.1)
- P-3.3 Run order on staging: dry-run, Langston reads the counts, then apply outside 02:00-04:30Z. Rows whose result is outside both stores get `unreplayable_result_unavailable`, not a guess. (F4)

**P-4 — OBJ-4: count every correlation skip (F6)**
- P-4.1 One helper `recordCorrelationSkip({ site, symbol, assetClass, reason, intervalMinutes })` called at S1, S3, S4, S5 (separated from real errors: the skip no longer throws), and S6's three points.
- P-4.2 **Sink — a design decision for Langston:** a new small table `correlation_skip_daily` (`day`, `site`, `asset_class`, `symbol`, `reason`, `count`, upsert-increment), migration + rollback in git. Chosen over the existing telemetry tables (`safety_telemetry`, `telemetry_history`, `safety_event_log`) because each has a fixed meaning and readers that would start counting skips as safety events. No alert (the `#679` per-symbol treadmill); the count is read at Step 7 and by `#1266`.
- P-4.3 The held interval rule is not touched (F7).

**P-5 — OBJ-5: no silent defaults (F5, F8)**
- P-5.1 `replay-ablation.ts:258-266`: missing constant ⇒ `addAlert` (`../services/system-alerts.js`, pattern at `b75-cold-liveness.ts:58-72`), skip the delete, run continues; unit test with the constant absent.
- P-5.2 Emitter: missing `b67_0_ablation_emit_enabled` ⇒ refuse the emit and alert once per process, instead of reading missing as enabled.

**P-6 — cleanup that falls out of the read (F8)**
- Delete the duplicate classifier and type (rule 18, `DELETED_COMPONENTS_LOG.md`); fix the three stale headers and `analytics.tsx:2502`.

**P-7 — tests**
- Extend `server/tests/unit/b-new-33-factor-replay-core.test.ts`: open/none/ambiguous/legacy states; precedence and unit conversion with a trade at +0.4 % in the archive (40 → 0.004 → breakeven) and one at +0.6 %; the missing-constant refusals; the skip helper.

**UNAUDITED:** none. Every plan item points at a finding above.

---

## 6. Verification plan (Steps 7-8) and the observation window

- **OBJ-1 (a):** open-trade list taken at 03:55Z, then the 04:00Z run, then: every ablation row whose trade was in that list is still `pending`. Result, window and query go on `#1265` and row 152's study-record pointer (KD-186 r4 release condition).
- **OBJ-1 (b):** one query, two windows, published together — pre-deploy (expect non-zero: rows labelled real-rejected whose trade later closed) and the first post-deploy week (expect 0).
- **OBJ-1 (c):** pending stays under 5,000 each night of the week.
- **OBJ-2:** the four proofs as the scope states them, with the +0.4 % trade traced store → converted → band.
- **OBJ-3:** dry-run counts, applied counts, written = selected, 20-row traced sample.
- **OBJ-4:** the counter table read after a trading day; S4 is expected to show counts the logs never could.
- **OBJ-5:** the unit test, plus a staging run deleting as today.
- **UI:** the Factor Calibration panel (Drift Dashboard tab, Analytics page) in Claude-in-Chrome, before and after, showing won/lost appearing.

**Deploy timing (PM slot rule):** no deploy before B-ENTRY-GATE closes (Dec 15 08:00Z window end, verdict Dec 15 12:00Z); then outside 02:00-04:30Z and 14:30-21:00Z, naming every open window with `--in-window`. The window row below is filed in this commit; its `expected_by`/`review_by` are amended when the deploy lands.

---

## 7. AUDIT AIDS RUN

All runs in `C:\DawnTraderV3-old` on a clean tree at `a8e547c27a4d96c496de779ba3ec53a6d89791af` (`git rev-parse HEAD`, recorded by hand for code search, which prints no ref). The components are byte-identical at `4233818da` (header of this file).

**Code search** — `node scripts/crew-tooling/code-refs.mjs classifyTradeOutcome --file server/services/factor-replay-core.ts` → header `code-refs.mjs 1.0, ts 5.6.3, 1431 files`; declaration `factor-replay-core.ts:281` + 10 references: the core's own export, `replay-ablation.ts`, `scripts/b-new-33-factor-backtest.ts` and the unit test — all followed into §2.2/P-6; none outside those files.

**Census** — header `CENSUS <name> at a8e547c27 (working tree)` on every run; every run reports `entry points touching the target (0)` because the replay is started by cron and the emitter by the app process, which census maps as `server/index.ts` → `vts-runner.ts:293` (reached 3 for the emitter).

| command | uses / files | followed up |
|---|---|---|
| `--symbol emitAblationRecord --file server/services/factor-ablation-emitter.ts` | 6 / 4, reached 3 | all three call sites in §2.1 / §3.6 |
| `--symbol buildVtsTradeIndex` | 1 / 2 | replay + b-new-33 CLI (§2.1) |
| `--symbol classifyTradeOutcome` | 9 / 2 | §2.2 |
| `--symbol computeReplayOutcomeFromTrade` | 4 / 3 | P-2 |
| `--symbol findMatchingTrade` | 14 / 4 | P-1.2 replaces it in both callers |
| `--symbol loadClosedVtsTradesFromDb` | 3 / 3 | P-1.2 |
| `--symbol runReplayAblation` | 1 / 1 | cron entry (§2.1) |
| `--table regime_factor_alternates` | 25 uses / 4 files; raw SQL 21 lines, 13 with a keyword: aggregator `:560`, `:1376`; emitter `:134`; b-new-33 `:76`, `:160`, `:200`, `:221`; parity `:90`, `:127`; b-new-36 `:108`, `:132`; b-new-37 `:122`; `b79-0f-collision-audit.sql:62` | each placed in §2.1/§2.2; the `.sql` file is a one-off audit query, read-only, not relevant |
| `--table vts_open_trades` | no pgTable declaration; raw SQL 101 lines, 50 with a keyword | the object confirmed from its write site, `vts-trade-persistence.ts:191-215`; the readers this batch touches are the replay loader and P-1.2's open read; the rest (GC, boot rehydrate, routes) are not changed and not relevant |

Census `searched` line, quoted: `{"ref":"a8e547c27 (working tree)","typescript_program_files":1431,"import_graph_files":1600,"start_files":["server/index.ts"],"server_files_scanned_for_entry_points":699,"entry_point_lines_total":183,"pm2_entries":2,"systemd_unit_files":55,"raw_sql_files_scanned":1176}`.
Census "cannot see" lines, quoted: raw SQL strings; string-keyed access; dynamic `import()`/`require()` with a computed path; JavaScript/shell/Python/systemd (`scripts/` holds most JS incl. crew tooling); TypeScript outside both tsconfig includes (`scripts/` about 40 files, `docs/`, `e2e/`, `tests/`, `types/`, `chaplet/`, `diagnostics/`, root configs; `server/legacy` and build output excluded); routes reached by HTTP string; systemd/cron on a host but not in the repo; PM2 runs `dist/`, mapped back by assumption; entry points not using `.start`/`setInterval`/`cron.schedule`/`cron.createTask`/`cronRegistry.register`.

**History** — `node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase`, header `HISTORY <path> at origin/migration/aws-supabase (a8e547c27a4d; no fetch performed)`:

| file | commits | attributed | batches | unattributed |
|---|---|---|---|---|
| `server/scripts/replay-ablation.ts` | 10 | 8 | 5 | 2 |
| `server/services/factor-replay-core.ts` | 5 | 3 | 2 | 2 (incl. `ca10b8534` revert) |
| `server/services/factor-ablation-emitter.ts` | 7 | 6 | 5 | 1 |
| `scripts/b-new-33-factor-backtest.ts` | 4 | 3 | 2 | 1 |
| `server/services/drift-dashboard-aggregator.ts` | 46 | 44 | 23 | 2 |
| `server/asset_classes/xstock_spot/eval-cycle.ts` | 76 | 59 | 37 | 17 |
| `server/services/signal-orchestrator.ts` | 219 | 120 | 67 | 99 |
| `server/services/vts-runner.ts` | 324 | 171 | 86 | 153 |

Unattributed commits read by hand: `ca10b8534`, `1c5c8839f`, `f3cbe2d14`, `dbdde1bfe`, `bd76492b4`/`c74ff4dbf`, `892da2f27` — none records a decision that the replay should score breakeven or finalize open trades. History "not covered" line, quoted: batch-ids only in commit bodies; prose-name issues; history before the first commit; phase-scoped sub-batch ids; basename ledger matching; one-rename proof; multi-hop renames untested.
**`scripts/` exclusion (not printed by census):** the three `scripts/b-new-3x` files and `scripts/b-new-33-parity-check.ts` are outside both TypeScript programs; I grepped `scripts/` by hand for `regime_factor_alternates`, `regimeFactorAlternates`, `replay_outcome`, `pnl_usd` and `classifyTradeOutcome` — re-run as `git grep` at `4233818da`. Hits: `b-new-33-factor-backtest.ts` (the CLI writer, §2.1), `b-new-33-parity-check.ts`, `b-new-36-cohort-diagnostic.ts`, `b-new-37-inversion-forensics.ts` (read `outcome` only, none reads `pnl_usd`), and two one-off SQL files: `b79-0f-collision-audit.sql` (a read-only count, line 62) and `b79-0f-collision-backfill.sql` (the table named in a comment, line 20; its only write is to `signal_eval_archive`). The two SQL files are not relevant: neither reads or writes the outcome.

**The eight blind-spot lines:**
1. **Value lists agreeing** — touched: the replay's label set vs the aggregator's SQL CASE and `analytics.tsx`'s labels; compared by hand (§2.2) and re-checked at Step 3 when P-1.3 adds labels.
2. **Literal copies of a list** — touched: the duplicate `classifyTradeOutcome` and band literals; the only copy is `replay-ablation.ts:285-308`, deleted in P-6.
3. **Properties and fields** — touched: `replay_outcome.outcome`, `.pnl_usd`, `.exit_reason`, `.source`, `.notes`, `context.shadow`, `metadata` keys; grepped by key string across `server/`, `client/`, `scripts/`; readers listed in §2.2.
4. **Sibling producers** — touched: three emitters of ablation rows (VTS, orchestrator, xStock eval cycle) and three writers of outcomes (§2.1); all named.
5. **Meaning** — touched: `admitted_breakeven` meant "no result" for DB rows, not "result within ±0.5 %" (F2); `unreplayable_real_rejected` meant "trade still open" (F1); `pnl_usd` holds a fraction (F2). Each re-derived from data.
6. **Error paths** — touched: S2/S5 catch paths (§3.6), the unmatched path (F1), the missing-constant path (F5).
7. **Library behaviour** — touched: drizzle `lt()` on `evaluatedAt` in the delete (unchanged); `pg_try_advisory_lock` semantics are session-scoped, so P-3.2 takes and releases it on one held connection — checked at Step 3 against the pool.
8. **Files outside the TypeScript programs (`scripts/`)** — touched: see the `scripts/` exclusion paragraph above.

---

## 8. Governance documents this batch will update at Step 10

System Manual (replay semantics, labels, stores, units — `:12252` area), System Impact Map (B67.0 block `:2162-2204` stale status and new writers/lock/table), `DELETED_COMPONENTS_LOG.md`, `RUNNING_ISSUES.md` (`#1265`, `#1266`, cross-ref `#596`), `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `SPRINT_TO_LIVE_PLAN.md` row, memory files, the database map pages for the new table. Judged at Step 10: `ADJUSTMENT_FRAMEWORK.md` (only if the new constants are calibration settings — they are operational bounds, so likely N/A), `CHANGES_AND_FIXES.md`.

---

## 9. Plain-language summary

**What the audit turned up.** The nightly replay that scores the VTS's regime-factor records has been writing down the wrong answer for almost every record. When it checks a record the same night the trade opened, it finds no closed trade and marks the record "rejected" for good — that is about half the table. When it does find the trade, it reads a copy that never stored the result, so it writes "breakeven, zero profit" — the other half. Not one record in 59,091 says won or lost. The real results do exist: in the VTS's own trade files for crypto, and in the exit archive for xStock, which between them cover 79-98 % of the records depending on class and label. The crypto records also carry the wrong id, which is why an earlier check thought they could not be matched; they can, almost all of them uniquely.

**The plan.** Make the replay wait for a trade to close (up to a 10-day limit set in the database), match by the trade's own id, and read the result from the trade files or the exit archive — never from the empty copy. Re-score the 57,878 existing records once with a reviewed script rather than through the nightly queue, which would take two weeks while old records are being deleted. Count every time the correlation collector skips a symbol, in a small table that survives restarts. Make the two settings that silently fall back to a default refuse and raise an alert instead. None of this changes a trading decision — the xStock correlation factor is record-only, and the replay is an observation path.

REVIEWER: claim-only · (A) DB-matched rows always score zero-profit breakeven / unknown exit because the DB loader's trade carries no net profit; (B) the Factor Calibration win rate counts unreplayable rows in its denominator — name the objects that settle each and the other states they allow · no hit on either. Its one open state for (A), a net-profit key already present in the open-time record, is the data question F2 measured directly (0 of 3,163 recent closed non-twin trades carry any result key in `context`). It also named the active pass's `unreplayable_active_no_signal_id_join` label, now added to §2.1 · re-derived n/a (no hit)
NOT RE-READ (load-bearing, not routed to a second reader): the F4 per-class store table; the F6 six skip points; the §6.7 re-queue pass count.
