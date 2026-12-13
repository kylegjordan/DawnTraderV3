# B-VTS-REPLAY-GAPS — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture (as declared in the scope, `B_VTS_REPLAY_GAPS_SCOPE.md` r2)
owner: CC-A (OLD Claude) · issues `#1265`, `#1266` · plan: `SPRINT_TO_LIVE_PLAN.md` "CC-A list" row 4, `MASTER_PLAN.md` OLD Claude item 5
code read at: `origin/migration/aws-supabase` = `0ce41d633ea31db18bb138dd45719b9080ced034` (round 2). Round 1 read at `4233818da98e71812f2e59e6277fb5e0eacee243`; the audit aids ran at `a8e547c27a4d96c496de779ba3ec53a6d89791af`. `git diff --stat a8e547c27 4233818da` over every file this batch touches (the twelve in §2.1, plus `vts-trade-persistence.ts`, `analytics.tsx`, the replay-core unit test, the three `scripts/b-new-3x` readers and `exit-refusal-tally.ts`) shows no change except `1-system-manual/DEPLOY_WINDOWS.jsonl`; `git diff --stat 4233818da 0ce41d633` over the same files plus `scripts/` and `b75-retention-sweep.ts` shows only `scripts/crew-tooling/compaction-loop.py` (+63), not a batch file. So every `path:line` below holds at all three refs; the round-2 skip-site lines (§3.6) were re-read at `0ce41d633`.
staging reads: `dt-sql` (read-only role `dt_reader`) and the staging app logs, 2026-12-11 (round 1) and 2026-12-13 (round 2: one snapshot at 09:13:07Z for every join count, the warm-archive manifest, the trade files). Each number names its population. Round-2 queries and scripts are committed under `scripts/analysis/b_vts_replay_gaps/` (no data).
Step-1 ruling carried in: Langston, Discord `1580746242445811870` — PROCEED on OBJ-1, 2, 3, 5 with five conditions; OBJ-4's interval-rule change held; OBJ-6 folded into OBJ-1.
Step-2 round-1 ruling carried in: Langston, Discord `1580777633116065914` — CHANGES-NEEDED on three blockers (re-run the crypto join at one snapshot; results that still exist in the warm archive must not be labelled unavailable; the OBJ-4 census misses silent skips), PROCEED on everything else; OBJ-2, OBJ-5, P-6 and P-7 may be written now; P-1.2, P-1.3, P-3.1 and P-4.1 held until the blockers are folded in. Its six answers and carry items are folded below and listed in §0.1.
Step-2 round-2 ruling carried in: Langston, Discord `1581609328815898697` — all three blockers cleared and re-derived by him; P-1.2, P-3.1, P-4.1 cleared; P-1.3 cleared except one arm; "start Step 3 across the board". One new blocker (the 19 "unavailable" rows are closed-unpriced trades present in the hot archive) and two P-1.2 prose fixes, folded below and listed in §0.0.

---

## 0. PREVIOUSLY STATED → NOW

### 0.0 Round 3 (Langston `1581609328815898697`) — deltas against round 2 of this document

| # | PREVIOUSLY STATED (pre-audit r2) | NOW (r3) | REASON |
|---|---|---|---|
| T1 | 19 rows (10 trades) are `unreplayable_result_unavailable`, "verified absent from the files, the hot archive and the warm archive"; why "not investigated" | all 10 trades **have** a hot `exit_decision_archive` row, every one `exit_reason = 'time_stop_unpriced'` with `pnl_pct` NULL — a max-hold close on a position nobody could price (`vts-runner.ts:3343`, also `:3620`). They get their own terminal label, **`unreplayable_closed_unpriced`**. Truly absent from all three stores: **0** rows today | Langston's new blocker; r2 tested the hot archive for a *result*, not for a *row* |
| T2 | §0.2 D2 and §3.3: the signal's ms lies before the trade's | **the trade's ms lies within 5 s before the signal's** (`b1_join.sql`: `t.tms between sig.vms-5000 and sig.vms`); delta 27-1,637 ms; trade-before-signal in 4,943 of 4,943 crypto keys and 76 of 76 xStock keys; the opposite direction joins 0 | the prose contradicted the query it described (Langston) |
| T3 | 5,000 ms window, no margin stated | nearest non-matching same-(class, symbol, strategy) candidate within ±1 h: **656,581 ms** crypto, **58,480 ms** xStock; at ±60 s xStock gains 21 extra candidates | Langston's figure, added so the window reads as chosen, not lucky |
| T4 | Step 7 alert when "unavailable" exceeds 1 % of a night's matched rows | the alert counts `unreplayable_result_unavailable` only; `unreplayable_closed_unpriced` is counted and reported, never paged | as written it would page on a structural class |

### 0.1 Round 2 (Langston `1580777633116065914`) — deltas against round 1 of this document

| # | PREVIOUSLY STATED (pre-audit r1) | NOW (r2, snapshot 2026-12-13 09:13:07Z) | REASON |
|---|---|---|---|
| R1 | OBJ-3 re-scores **57,878** rows; 728 legacy rows join no trade | OBJ-3's population (`vts_trade`, replayed, `admitted_breakeven` or `unreplayable_real_rejected`) is **58,311** rows, evaluated 09-14 → 12-13; **every one joins a trade** (§3.3) | r1's join query restricted its trade set to `asset_class = 'crypto_spot'`, so xStock rows keyed by time found no candidate — those were the "728 legacy". Also the 90-day delete ran between reads (oldest row 09-11 06:53Z → 09-14 04:34Z) and the table grows nightly |
| R2 | crypto join: **50,854 of 50,864** unique, 10 with two candidates | crypto **49,292** rows (breakeven 25,266, rr 24,026): **0 ambiguous, 0 unjoined** at one snapshot | Langston re-ran it and got 49,896; r1 mixed two snapshots. Why r1's 10 two-candidate rows are gone is **not established** — the delete moved the oldest row by three days, which is a hypothesis, not a measurement |
| R3 | "728 legacy" (one set) | two named legacy sets: **(a) crypto signal-id rows, 49,292**, joined by the time key; **(b) xStock pre-id time-key rows, 630** (evaluated 09-18 → 10-06), joined by the same key. xStock rows from the id era (8,389) join by id | Langston asked for the two sets to be named apart |
| R4 | result coverage 84.5 / 97.7 / 78.8 / 96.9 % per class and label | the precedence projection over all 58,311 rows (§3.4): **file 52,544 · never filled 5,357 · open 391 · closed unpriced 19** (relabelled in r3, §0.0 T1) | r1 measured coverage by store; r2 projects the actual precedence the code will run, including the warm archive |
| R5 | F4: the trade files are "not the xStock store"; xStock reads the archive | **false.** The trade files hold xStock results, keyed by `signal.id` (= `vts_open_trades.id`); 7,770 of the 9,019 xStock rows (8,389 by id + 630 by time key) take their result from a file (§3.4) | r1 matched files on `id` only; adding `signal.id` as a key found them |
| R6 | §6.6: ≈2.3 % / 15.5 % of rows "result unavailable", terminal | those were **never-filled** maker entries (5,357 rows), which get their own terminal label; the remaining **19 rows from 10 trades** are closed-unpriced (corrected in r3, §0.0 T1: present in the hot archive as `time_stop_unpriced`, `pnl_pct` NULL), and truly unavailable is **0** | r1 counted never-filled as unavailable |
| R7 | results not in the hot archive are unavailable | the warm `exit_decision_archive` objects for 2026-09 (5,366 rows) and 2026-10 (7,122) are verified and readable; **WARM_ONLY = 0** — no row's result exists only in warm; files and warm agree on all 3,180 overlapping trades (§3.4) | Blocker 2 |
| R8 | OBJ-4: six skip points, one silent | **nine skip points, four silent** (S4, S6a, S7, S8); S2 is a real error, not a skip (§3.6) | Blocker 3; r1's own table already showed S4 and the orchestrator's short-series branch as silent and still counted "one" |
| R9 | §2.1: 0 `unreplayable_active_no_signal_id_join` rows "at 02:20Z" | the table holds **only** `source_type = 'vts_trade'`: 58,601 rows, oldest 09-14 04:34:13Z, newest 12-13 09:06:56Z — 0 `active_signal` rows of any label | Langston's §2.1 correction |
| R10 | age bound seeded from "hold max 7.01 d" | the bound reads the hold ceiling the code enforces (`vts-runner.ts:1376` `MAX_HOLD_MS` 7 d; `:961` shadow 48 h; `:1391-1396` `isVtsMaxHoldEnabled()`), seeded 10 d; past the bound a trade **alerts and stays pending** — no terminal label | Langston answer 3 |
| R11 | P-5.2: a missing emit switch refuses the emit | **inverted:** alert once per process and keep emitting | Langston answer 2 |

### 0.2 Round 1 — deltas against the scope

| # | PREVIOUSLY STATED (scope r2) | NOW | REASON |
|---|---|---|---|
| D1 | `admitted_breakeven` 30,749 and `unreplayable_real_rejected` 27,857 rows; table 59,058 rows; "about 58,600" rows to re-score (§1.1, OBJ-3) | re-scorable rows **57,878**; table **59,091** rows (oldest `evaluated_at` 09-11 06:53Z); a second read at about 02:20Z gave 59,101 (30,749 breakeven, 27,857 real-rejected, 495 pending), as the table grows each night | re-read 2026-12-11 after another night's run; the scope's figure summed both labels without removing the 728 legacy rows that join no trade (§3.3) |
| D2 | §6.1: crypto ablation ids do not join `vts_open_trades` (0 of 420) | crypto rows **do** join, by a time key: the ablation id is the signal id `vsig_…<ms>`, the trade id embeds its own `<ms>`, and the trade's ms lies within 5 s before the signal's (the trade is stamped first; delta 27-1,637 ms). **50,854 of 50,864** crypto `breakeven`+`rr` rows have exactly one candidate trade | the 0-of-420 test joined on the literal id; root cause is the emit passing `signal.id` instead of the trade id (`vts-runner.ts:3119`, finding F3) |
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

**Exactly one deleter**: `replay-ablation.ts:264` (census over drizzle and raw SQL found no other `DELETE` on the table; `scripts/` checked by hand, §7). **Three writers of the outcome columns** — the cron's VTS pass, the cron's active pass, and the b-new-33 CLI — and **no mutual exclusion among them**: a grep for `pg_advisory`, `FOR UPDATE` and `.transaction(` over the four writer files (`replay-ablation.ts`, `factor-replay-core.ts`, `factor-ablation-emitter.ts`, `scripts/b-new-33-factor-backtest.ts`) returns 0 in each. Control: the same grep over `server/` returns `cron-occurrence-runner.ts`, `xstock-bar-availability.ts` and `storage.ts`, so the pattern can match. This covers those four files only, not every query that could touch the table. The active pass (`replay-ablation.ts:125-161`, its pending select `:128-137`) writes only `unreplayable_active_no_signal_id_join`, because `closed_trades` carries no signal id. **Round 2 correction:** the table holds **no** `active_signal` rows at all — all 58,601 rows are `source_type = 'vts_trade'` (read 2026-12-13, oldest 09-14 04:34:13Z, newest 12-13 09:06:56Z) — so the active pass has never had input in the retained window, and this batch does not change it. Why no active-signal row is emitted while paper-mode active trading is on (the emitter's early return when a signal has no alternates, `factor-ablation-emitter.ts:171`, is one hypothesis, untested) is outside this batch's scope: it goes to PM as a **proposal for Kyle's list**, owner CC-A, not placed and not started. The comment at `:119-124` ("active trading is OFF (closed_trades has 0 rows total)") is stale and is corrected in P-6. P-2.5's `admitted_%` filter also keeps such rows out of the calibration win rate. Today they do not overlap because the CLI is run by hand. OBJ-3 adds a fourth writer, so the plan adds the lock (P-3.2).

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

The VTS pass selects up to 5,000 pending rows (`replay-ablation.ts:187-196`, with no `ORDER BY` — so which 5,000 is unspecified; P-3.1 adds `ORDER BY evaluated_at ASC` to both pending selects, `:137` and `:196`) and, for each, calls `findMatchingTrade` against an index of **closed** trades only (`buildVtsTradeIndex(14)`, `factor-replay-core.ts:96-147`; DB loader `:164` reads `closed = true`). A row emitted at trade open is checked that night; the trade is still open (hold up to 7 d, `vts-runner.ts:1376`; shadow 48 h, `:961`), no closed trade matches, and `buildUnmatchedReplayOutcome` writes the terminal `unreplayable_real_rejected`. Nothing re-selects a terminal row.
**Measured** (`q_b1nt.sql`, rows by label × whether the joined trade's close came before the row's `replayed_at`): in the last 7 days every crypto `rr` row (1,590) and every xStock `rr` row (545) was finalized while its trade was still open; older rows the same (crypto 23,056, xStock 2,666). That is the known positive OBJ-1 proof (b) needs.
**Hold bound for the age limit:** the bound reads the ceiling the code enforces rather than an observed maximum — `vts-runner.ts:1376` `MAX_HOLD_MS` = 7 d, `:961` `SHADOW_MAX_HOLD_MS` = 48 h, and `:4063` passes `maxHoldMs: isVtsMaxHoldEnabled() ? MAX_HOLD_MS : Infinity`, where `isVtsMaxHoldEnabled()` (`:1391-1396`) reads `max_hold_switch.enabled_vts` and returns false on a cold module. With the switch off there is no ceiling, so the 10-day bound applies regardless and its breach is an alert, not a label (P-1.3). Observed for context only: longest hold crypto open 6.27 d / closed 7.00 d; xStock open 6.46 d / closed 7.01 d (`vts_open_trades`, non-twin, all rows, 2026-12-11).

### 3.2 F2 — every DB match is a zero-profit breakeven (OBJ-2)

`computeReplayOutcomeFromTrade` (`factor-replay-core.ts:294`) reads `Number(trade.netProfit ?? 0)`; the DB loader (`:164`) builds `netProfit` from `context`, which never holds it (F-provenance above), so it is `null`, becomes `0`, and `classifyTradeOutcome(0)` returns breakeven. `exitReason` falls back to `'unknown'` the same way.
**Measured:** of trades closed in the last 3 days, **0 of 3,163** non-twin trades carry any result key in `context`. Table-wide: crypto 25,250 `breakeven` / 24,646 `rr`; xStock 5,499 `breakeven` (4,820 + 679 legacy) / 3,211 `rr` (3,162 + 49); **0 won, 0 lost**. Last run's own counters: pending 744 → matched 449 (all breakeven) / unmatched 295.
**Units (condition 1):** `classifyTradeOutcome` bands at ±0.005 as a FRACTION (`:281-291`); the trade files carry `netProfit` as a fraction; `exit_decision_archive.pnl_pct` is a PERCENT (`vts-runner.ts:4355` writes `(netPnl * 100).toFixed(2)`, row written at `:3409`). The field `pnl_usd` holds the fraction — its name is wrong. `shared/schema.ts:661-720` has no money column on this table.

### 3.3 F3 — the crypto emit uses the signal id, not the trade id

`vts-runner.ts:3119` passes `{ kind: 'vts_trade', vtsTradeId: signal.id }`; the trade id is built at `:3097` (format at `:2397`). xStock already passes the real trade id (`eval-cycle.ts:1389-1424`). The comment at `:4492-4499` ("matches the vts_trade_id stored on ablation rows at emit time") is wrong for crypto since the DB became the trade source.

**Join, round 2 — one snapshot** (`scripts/analysis/b_vts_replay_gaps/b1_join.sql`, 2026-12-13 09:13:07Z). Population: `source_type = 'vts_trade'`, replayed, outcome `admitted_breakeven` or `unreplayable_real_rejected` = **58,311** rows, evaluated 09-14 → 12-13. Time key: the ablation id `vsig_p10_<ms>` against the trailing `_<ms>` of a trade id, `<ms>` of the trade within [signal ms − 5,000, signal ms] — **trade before signal**: the trade's ms precedes the signal's in 4,943 of 4,943 crypto keys and 76 of 76 xStock keys, delta 27-1,637 ms, and the opposite direction joins 0 (Langston's re-derivation, `1581609328815898697`) — same class, symbol and strategy, over **all** `vts_open_trades` rows (both classes, open and closed). Id rows join `vts_open_trades.id` directly.

| class | outcome | by time key | by id |
|---|---|---|---|
| crypto | `admitted_breakeven` | 25,266 | — |
| crypto | `unreplayable_real_rejected` | 24,026 | — |
| xStock | `admitted_breakeven` | 589 | 5,117 |
| xStock | `unreplayable_real_rejected` | 41 | 3,272 |

**0 rows have two candidates; 0 rows join nothing.** The two legacy sets, named apart: **(a) crypto signal-id rows, 49,292** — every crypto row, because the crypto emit has always passed the signal id; **(b) xStock pre-id time-key rows, 630** — evaluated 09-18 → 10-06, before the xStock emit passed the trade id. Both join by the time key.
**Why round 1 differed:** r1's query (`q_obj3.sql`) had the same shape but its trade set was limited to `asset_class = 'crypto_spot'`, so set (b) found no candidate and was reported as "728 legacy, unjoinable". r1's 10 two-candidate crypto rows came from an earlier snapshot; at r2's single snapshot there are none, and why is **not established** (between the reads the 90-day delete moved the table's oldest row from 09-11 06:53Z to 09-14 04:34Z, which may have taken them — a hypothesis). The matcher keeps an `ambiguous` state anyway (P-1.2), so a future two-candidate row is caught rather than guessed.
**Why 5,000 ms (margin).** Widened to ±1 h, the nearest *non*-matching candidate with the same class, symbol and strategy is **656,581 ms** away for crypto and **58,480 ms** for xStock, against matches inside 1,637 ms. At ±60 s xStock already picks up 21 extra candidates, so the margin is real but not large on xStock; the matcher's `ambiguous` state covers the case where it closes. **Shadow and twin trades:** §3.3 joins over all `vts_open_trades` while P-1.2 reads with the shadow-excluding predicate; of the time-key matches, 0 carry `context.shadow`, 0 carry `mtTwin`, 0 have a `shadow_` id, so no row loses its match to the predicate. (Both figures are Langston's, `1581609328815898697`.)
So "real rejected" is a mislabel for every `vts_trade` row in the population: a real trade existed for each.

### 3.4 F4 — where the result actually lives, per class (OBJ-2 store choice, open item 2)

**Round 2 rewrite** (Langston blocker 2). Round 1's table is superseded: it matched trade files on `id` only, so it read xStock as "not in the files", and it counted never-filled entries as missing results (§0.1 R4-R7).

**The stores** (all read 2026-12-13):

| store | unit | key | retention |
|---|---|---|---|
| trade files `/home/deploy/dawntrader/logs/virtual_trades/*.json` (`netProfit`, `exitReason`, `resultType`) | fraction | **both** `id` and `signal.id`; `vts_open_trades.id` equals the file entry's `signal.id` | 256 files on disk, oldest 2026-03-31; no prune path found in code; the replay's index window is hard-coded 14 d (`replay-ablation.ts`, `buildVtsTradeIndex(14)`) |
| `exit_decision_archive`, hot (`pnl_pct`, `exit_reason`) | percent | trade id | `hot_retention_days` = 30 on `captured_at` |
| `exit_decision_archive`, warm (B75 objects) | percent | trade id | manifest: 2026-05 cold + warm 4,145 rows · 06 warm 4,408 · 07 warm 2,753 · 08 warm 2,379 · **09 warm, verified, 5,366** (hot partition dropped 10-31) · **10 warm, verified, 7,122** (hot dropped 12-01) |
| `vts_open_trades` | — | trade id | no result (F2); identity and open state only; `closed_gc_retention_days` = 365 |

**Projection — the precedence the code will run, over OBJ-3's whole population** (`b2_rows.sql` → `b2_extract.py` → `b2_files.py` → `b2_an2.py`; precedence: trade open → file result → hot archive with a result → hot archive with `pnl_pct` NULL (closed unpriced) → warm only → never filled → unavailable; the 09 and 10 warm objects rehydrated, 12,488 rows, to a private staging scratch directory and deleted after this read):

| class | outcome | file | hot only | warm only | never filled | open | closed unpriced | total |
|---|---|---|---|---|---|---|---|---|
| crypto | `admitted_breakeven` | 21,306 | 0 | 0 | 3,960 | — | — | 25,266 |
| crypto | `unreplayable_real_rejected` | 23,468 | 0 | 0 | 258 | 290 | 10 | 24,026 |
| xStock | `admitted_breakeven` | 4,628 | 0 | 0 | 1,078 | — | — | 5,706 |
| xStock | `unreplayable_real_rejected` | 3,142 | 0 | 0 | 61 | 101 | 9 | 3,313 |
| **all** | | **52,544** | **0** | **0** | **5,357** | **391** | **19** | **58,311** |

- **WARM_ONLY = 0.** No row's result exists only in the warm archive. Where files and warm both hold a trade, they **agree on 3,180 of 3,180** trades. The hot archive likewise adds 0 rows the files lack.
- **The 19 closed-unpriced rows come from 10 trades:** crypto `vts_INIT_USD_vwap_pullback_1794304799204`, and nine xStock trades (EPAM, WTW, ORLY, PDD, HPQ, MAR, MPC, VLO, PSX) opened 11-05 → 11-27, closed 11-12 → 12-04, all non-shadow. None is in the trade files; **each has a hot `exit_decision_archive` row with `exit_reason = 'time_stop_unpriced'` and `pnl_pct` NULL.** The write site says why: the max-hold close passes `null` for the price and every outcome, so the row carries `exit_price`, `pnl_pct` and `r_multiple` NULL (`vts-runner.ts:3343`, also `:3620`). All ten closed exactly 7 days after opening, at `MAX_HOLD_MS`; 7 were maker and 3 taker, so none is never-filled. That is a real terminal outcome — a position held to the ceiling that nobody could price — and it gets its own label, `unreplayable_closed_unpriced`. **Truly absent from the files, the hot archive and the warm archive: 0 rows.** Positive control (staging, `exit_decision_archive`, last 40 days, read 2026-12-13): `time_stop_unpriced` 12 rows, 0 with `pnl_pct`; every other reason priced on every row (SL_hit 7,842 · TP_target_hit 2,213 · time_stop 207 · manual 7 · TRAIL_hit 2); no exit reason names a never-filled entry, so a never-filled trade cannot reach the closed-unpriced arm. *(Corrected in r3: r2 said these were absent from the hot archive and that why was not investigated — §0.0 T1.)*
- **Never filled (5,357 rows)** is a maker entry that expired unfilled — a real terminal state, not missing data.

**Id presence on closed file records** (`b2_idpresence.py`, every closed record in the 256 files):

| `asset_class` in file | closed | has `id` | has `signal.id` | has `originalTradeId` | `id` = `signal.id` |
|---|---|---|---|---|---|
| `crypto_spot` | 11,581 | 11,581 | 11,132 | 0 | 0 |
| (none — older records) | 4,910 | 4,910 | 4,910 | 0 | 0 |
| `xstock_spot` | 24,072 | 24,072 | 22,383 | 0 | 0 |

So P-2.4 indexes **both** keys: the records with no `signal.id` (crypto 449, xStock 1,689) are reachable only by `id`, and `id` never equals `signal.id`.

**Disposition of blocker 2 — no warm read in code in this batch.** Measured WARM_ONLY = 0 means a warm reader would change no row today. The rule instead: **`unreplayable_result_unavailable` is written only for a row verified absent from the files, the hot archive AND the warm archive.** OBJ-3's dry-run re-runs the warm-only count against the current manifest and **refuses to apply if it is not 0** (P-3.3). Going forward, the nightly pass reads a row the night after its trade closes, and a row waits at most the 10-day bound before alerting, so its exit is well inside the hot archive's 30-day window; a nightly row's only copy cannot have moved to warm yet (an inference from the two windows, not measured). A warm read for future re-scores, following the precedent in `scripts/analysis/kd170/p2_join.py`, is recorded as an item on `#1265`, not built here.

### 3.5 F5 — `?? 90` on a DB-governed setting (OBJ-5)

`replay-ablation.ts:258-266`: `getConstant(..., 'b67_0_alternates_retention_days') ?? 90`. Live value 90 (`module_constants`). The emitter has the same shape the other way: `persistRecord` skips only when `b67_0_ablation_emit_enabled === false`, so a missing row reads as enabled (`factor-ablation-emitter.ts`, finding F8).

### 3.6 F6 — correlation skips: nine points, four silent, none durable (OBJ-4)

**Round 2 re-census at `0ce41d633`** (Langston blocker 3). PREVIOUSLY: six skip points, one silent. NOW: nine skip points, four silent (S4, S6a, S7, S8). REASON: r1 listed the orchestrator's three branches as one row, missed the xStock config gate with no `else` and the orchestrator's `symbolCtx` null, and counted only one silent point although its own table showed two.

| # | site at `0ce41d633` | today | |
|---|---|---|---|
| S1 | `eval-cycle.ts:1402-1403` xStock `'skip' in inputs` | `console.warn('[B-XSTOCK-CORRELATION-COLLECT][SKIP] …')` | the `#1266` case |
| S2 | `eval-cycle.ts:1420-1421` catch | `[ERROR]` line — a real error | **not a skip**; counted as an error |
| S3 | `vts-runner.ts:2974-2976` config null | `console.warn` | (a second config-null warn at `:3004-3005`) |
| S4 | `vts-runner.ts:2977` series short or missing | **silent** | |
| S5 | `vts-runner.ts:2980` skip → `throw`, caught `:2998-3003` | logged as "emit failed" — **a skip reported as an error** | |
| S6a | `signal-orchestrator.ts:1988` series short | **silent** | |
| S6b | `signal-orchestrator.ts:1991` skip → `throw`, caught `:2009-2014` | logged as "emit failed" | |
| S6c | `signal-orchestrator.ts:2016-2017` config null | `console.warn` | |
| S7 | `eval-cycle.ts:1400` `if (pcCfg !== null && pcCfg.computeCorrelationEnabled)`, no `else` | **silent** — xStock correlation config null or compute disabled emits nothing | |
| S8 | `signal-orchestrator.ts:1986` `config !== null && symbolCtx !== null` — `symbolCtx` null | **silent** | |

**Not counted as a skip:** `eval-cycle.ts:1397` `if (tradeId)` — no trade was opened, so there is nothing to correlate.
**The count is a classification, stated so it can be checked:** S7 is one `if` with two conditions (config null, compute disabled) and is one row here; split, and with `:1397` counted, the same sites read eleven points with six silent. S5 and S6b are counted as skips although they log as errors. P-4.1 instruments every one of these sites whichever way they are counted, with `:1397` excluded because no trade exists to record against.
**Gate difference, recorded on `#1266`, not changed:** `pair-correlation.ts:231` returns factor 1.0 with a disabled flag when `!computeCorrelationEnabled`, so the crypto paths still emit a record through it; the xStock eval cycle gates *outside* the function (S7) and emits nothing. P-4.1 counts S7's disabled case as reason `compute_disabled` and leaves the gate itself unchanged.

The skip reason is produced in exactly one place: `resolveCorrelationInputs` (`pair-correlation.ts:166-169`) returns `{ skip }` only for xStock when the inferred interval is not 15 or 60 minutes. **Log read:** 0 lines matching any of the S1/S3/S5/S6 strings in the error stream (content back to ~11-11) and 0 `CORRELATION-COLLECT` lines in the out stream; 6 `[B68.3][correlation]` lines in one out file. **No positive control exists** — no skip line is known to have been written in that window — so this is "not shown", not "absent" (D7).
**Not a skip gap (withdrawn, §9.4 #5):** xStock trades opened 12-04 → 12-11 lack an ablation record for 3,362 of 4,748; the 2-day split shows all of them are shadow trades (`shadow_xstock_spot_…`, `context.shadow = true`, 1,276) or twin trades (`mtTwin`, 189), and **583 of 583** filled non-shadow, non-twin xStock trades have a record. Shadows and twins are excluded from the learning feed by design (SIM `:98`, `VTS_OPEN_TRADES_EXCLUDE_SHADOW`).
**Counter model:** `exit-refusal-tally.ts` is a per-position in-memory tally with no alert (by design, `#679`). In memory is not durable — a restart empties it — so OBJ-4 needs a different sink (P-4.2).

### 3.7 F7 — the held interval rule: does the xStock factor feed a trading decision? (open item 4)

**No.** `module_constants` `pair_correlation.b68_3_apply_factor` is `false` for `xstock_spot` (and `true` for `*`, i.e. crypto). The orchestrator multiplies the factor into confidence only when `applyFactor` is true (`signal-orchestrator.ts` the `if (pairCorrelationConfig.applyFactor) modulatedConfChain *= result.factor` line); the xStock VTS path records with `factor_applied = false` (`eval-cycle.ts` comment above `:1395`). So changing the interval rule today is an observation-path change. **Recommendation: keep it held anyway** — the round-1 measured gap was 5 of 3,182, and with four silent skip points (§3.6) that count is not trustworthy (D7); OBJ-4's durable counter supplies the real population first, and the rule becomes decision-bearing the day `apply_factor` is flipped for xStock, which is a Phase-25 call that should carry the rule change with it under the edge-finding method. Recorded on `#1266`.

### 3.8 F8 — other things found

| finding | disposition |
|---|---|
| emitter: missing `b67_0_ablation_emit_enabled` row reads as enabled (F5) | **folded into this batch** (P-5.2) — same rule-15 class as OBJ-5, same file family. **Round 2 (Langston answer 2): inverted from r1** — a missing row alerts once per process and the emit **continues**; refusing would silently stop the very data this batch repairs. The emitter header at `factor-ablation-emitter.ts:24-25` ("emit defaults to true") is updated to say a missing row is alerted |
| emitter: no active-signal row is emitted while paper-mode active trading is on (§2.1 correction); `factor-ablation-emitter.ts:171` returns early when a signal has no alternates — one hypothesis, untested | **proposal to PM for Kyle's list**, owner CC-A, not placed, not started (Kyle 2026-10-19 rule) |
| `replay-ablation.ts:119-124` comment "active trading is OFF (closed_trades has 0 rows total)" is stale | **folded** (P-6) |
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
**Provenance:** the query came in with the panel at `a98ce7ff4` (B67, 2026-04-30), whose message describes it as a per-trade tertile win rate. The `unreplayable_real_rejected` label was already in the code: it first appears at `105d2b535` (B67.0, 2026-04-28). The commit message does not mention unreplayable rows, and no later commit chose to keep them. **Round 2 — the sibling readers and the original intent, read at `0ce41d633`:** every other reader of this table filters to the three `admitted_*` labels — `scripts/b-new-33-factor-backtest.ts:203` and `:225`, `scripts/b-new-36-cohort-diagnostic.ts:166` (`matchedOnly`), `scripts/b-new-37-inversion-forensics.ts:126`. The design note `Langston Design Asks/B67.5_PREREQUISITES_LANGSTON_REVIEW.md:209` says unreplayable rows do not count toward win rates (it names only won and lost, before `admitted_breakeven` existed). **Langston ruled (answer 6): the population is `admitted_%`, breakeven included** — matching the three siblings.
**What P-2.5 publishes with the panel's numbers:** the denominator (rows with an `admitted_*` outcome) and the excluded count (rows without one), per class.
**A divergence named, not fixed here:** the Factor Calibration framework brief (`Cross-Session Briefs/FACTOR_CALIBRATION_FRAMEWORK_BRIEF_2026-05-14.md:36`) defines a win as `pnl_usd > 0` over closed VTS trades and says nothing about unreplayable rows. Step 10 writes the population into the System Manual and names that divergence there.
**Disposition: folded (P-2.5)** — OBJ-2's UI proof reads this panel, so the batch depends on it.

## 4. Answers to scope §6 and Langston's five conditions

| item | answer |
|---|---|
| §6.1 open vs no trade | **Identity first, not the ±5 min key.** xStock id-era rows: by trade id (8,389). Crypto new rows: by trade id after F3's fix. Legacy rows — crypto 49,292 and xStock pre-id 630 — by the time key, which at the 2026-12-13 snapshot joins **every one of the 58,311 rows to exactly one trade: 0 ambiguous, 0 unjoined** (§3.3). A row whose trade is open stays pending; a row with no trade at all is `unreplayable_no_trade`. The `ambiguous` state stays in the matcher (P-1.2) because the next busy symbol can produce one, but it is not terminal (P-1.3). |
| §6.2 store coverage | §3.4. **Both classes: trade files first** (keyed on `id` and `signal.id`), the hot archive second; the warm archive adds 0 rows today and is re-checked by OBJ-3's dry-run. Round 1's "xStock: archive" is withdrawn — 7,770 of 9,019 xStock rows read from files. |
| §6.3 archive retention | `hot_retention_days` = 30, read from `module_constants`, applied on `captured_at`. |
| §6.4 does the xStock factor feed trading | No (F7). Interval rule stays held. |
| §6.5 unit + `pnl_usd` (condition 1) | Fraction throughout. Files are fraction; archive is percent ÷ 100 at the read. `pnl_usd` is renamed `pnl_fraction` in new writes and in OBJ-3's re-score; every reader is moved in the same commit. There is one reader: `computeFactorCalibration` (`drift-dashboard-aggregator.ts:1374`) reads it as `pnlUsd` with `COALESCE(..., 0)` — a second null-as-zero — and averages it into `avgPnlUsd` (`:1331`). The client declares `avgPnlUsd` (`analytics.tsx:2254`) and renders it nowhere, so no screen shows this value as money or as a percent today. P-2.3 renames it to `avgPnlFraction` end to end and drops the `COALESCE`; P-2.5 means a missing value no longer reaches the average. |
| §6.6 result unavailable (condition 2) | **Three terminal states, kept apart.** `unreplayable_never_filled` — the maker entry expired unfilled, a real outcome (5,357 rows on the re-score). `unreplayable_closed_unpriced` — the trade closed at the hold ceiling with no price, so its archive row carries `pnl_pct` NULL (`time_stop_unpriced`), a real outcome (**19 rows, from 10 trades**, §3.4). `unreplayable_result_unavailable` — written only when the trade is closed and absent from the files, the hot archive and the warm archive (**0 rows** today). Round 1's "crypto ≈ 2.3 % / 15.5 %" counted never-filled as unavailable and is withdrawn. Going forward: measured at Step 7, alert when `unreplayable_result_unavailable` exceeds 1 % of a night's matched rows; closed-unpriced is counted and reported, never paged. |
| §6.7 OBJ-3 route (condition 3) | **Direct reviewed write**, not the re-queue (Langston answer 4: OK). The re-queue would need ≈ 12 nightly passes (58,311 ÷ 5,000) while the 90-day delete eats the oldest rows. The direct write uses the same core functions, one transaction per batch of 1,000, under the shared advisory lock taken on a raw client (P-3.2). Selection = write count is asserted inside the script. |
| §6.8 census | §2. |
| condition 4 (age bound) | `ablation_framework.b67_0_open_trade_wait_days`, seeded **10** (Langston answer 3: OK). **The ceiling is read from code, not observed holds:** `vts-runner.ts:1376` `MAX_HOLD_MS` = 7 d and `:961` `SHADOW_MAX_HOLD_MS` = 48 h, but `:4063` passes `maxHoldMs: isVtsMaxHoldEnabled() ? MAX_HOLD_MS : Infinity`, and `:1391-1396` reads `max_hold_switch.enabled_vts`, false on a cold module. So with the switch off there is **no** ceiling: 10 = 7 d + 3 d margin when it is on, and an alert threshold when it is off. A row whose trade is open past the bound **raises an alert and stays pending** — no terminal label. Migration + rollback in git; a missing constant ⇒ refuse with alert, like OBJ-5. |
| condition 5 (two-window proof) | §6 below, query committed with the Step-7 evidence. |

---

## 5. Implementation plan (each item → its finding)

**P-1 — OBJ-1: wait for the close (F1, F3)**
- P-1.1 Change the crypto emit at `vts-runner.ts:3119` to pass the trade id built at `:3097`. (F3)
- P-1.2 Matcher: identity first. New `findTradeByIdentity` in `factor-replay-core.ts` — id for xStock id-era rows and for new crypto rows, the time key for the two legacy sets (crypto 49,292; xStock pre-id 630); returns `{ state: 'closed' | 'open' | 'none' | 'ambiguous', trade }`. The open state reads `vts_open_trades WHERE closed = false` (shadow excluded by the existing predicate). `ambiguous` is kept although the 2026-12-13 join found 0 (§3.3), because a busy symbol can still produce one. (F1, F3)
- P-1.3 Labels (round 2, Langston blocker 1): `open` → stays `pending`; `open` and older than `b67_0_open_trade_wait_days` → **stays `pending` and raises an alert** (no terminal label); `none` → `unreplayable_no_trade`; `ambiguous` → stays `pending` and raises an alert. Round 1's `unreplayable_trade_open_past_bound`, `unreplayable_ambiguous_trade` and `unreplayable_legacy_no_id` are dropped: the join leaves no legacy row unjoinable. `unreplayable_real_rejected` stops being written for `vts_trade` rows. The terminal labels a `vts_trade` row can now carry, in full: `admitted_*` (with a result), `unreplayable_no_trade`, `unreplayable_never_filled`, `unreplayable_closed_unpriced` (round 3), `unreplayable_result_unavailable`; `pending` is not terminal. (F1, F3, F4)
- P-1.4 The constant (condition 4): migration + rollback, `MANIFEST.txt`, refuse-with-alert when missing. (F5 rule)

**P-2 — OBJ-2: read the real result (F2, F4)**
- P-2.1 Result precedence (round 3): trade open → stays pending · trade-file `netProfit` (fraction) → hot `exit_decision_archive.pnl_pct / 100` → **present in the hot archive with `pnl_pct` NULL → terminal `unreplayable_closed_unpriced`** (the archive row's `exit_reason` kept on the outcome) → `never_filled` (terminal `unreplayable_never_filled`) → `unreplayable_result_unavailable`, written only for a closed trade absent from files, hot and warm. No arm is reached by fall-through: each tests its own condition. The DB row is used for identity and open state only. Each written outcome carries `source` (`file` | `archive_hot`). (F2, F4)
- P-2.2 Remove `?? 0` on profit and `'unknown'` on exit reason; a missing value is a state, not a default. (F2)
- P-2.3 `pnl_usd` → `pnl_fraction` in the writer (Langston answer 5: OK); the one reader (`drift-dashboard-aggregator.ts:1374`, its `COALESCE(..., 0)` removed), `RawCalibrationRow.pnlUsd`, `TertileBucket.avgPnlUsd` and the client type `analytics.tsx:2254` renamed to the fraction name in the same commit; the tests at `b-new-33-factor-replay-core.test.ts:161` (`toBe(0.012)`) and `:175` (`toBe(0)`, the null-as-zero `admitted_breakeven` case) updated; `SYSTEM_IMPACT_MAP.md:2166` updated at Step 10. (F2, condition 1)
- P-2.4 Trade-file index: keyed by **both** `id` and `signal.id` — measured on the 256 files, every closed record has `id`, `signal.id` is missing on crypto 449 / xStock 1,689, and `id` never equals `signal.id` (§3.4); window from the oldest pending row rather than the hard-coded 14 d, capped by the files present. (F4)
- P-2.5 `computeFactorCalibration` counts only rows with a result: add `replay_outcome->>'outcome' LIKE 'admitted_%'` (breakeven included, Langston answer 6) to its population, and return the denominator and the excluded count per class with the tertiles. (F9) **This changes what the Factor Calibration panel shows; it is folded because OBJ-2's UI proof reads that panel.**
- P-2.6 xStock rows carry the raw stored value alongside the converted fraction, plus `source`, so a percent-vs-fraction slip is visible in the row itself. (F4, Langston carry)

**P-3 — OBJ-3: re-score the existing rows (F1-F4)**
- P-3.1 `server/scripts/replay-rescore.ts` (inside the TypeScript program, so tsc and the tests cover it): selects `vts_trade` rows labelled `admitted_breakeven` with `source = db` or `unreplayable_real_rejected`, runs P-1.2 + P-2.1, writes in batches of 1,000 per transaction, asserts written = selected, prints before/after counts per label and class — each terminal label on its own line, `unreplayable_closed_unpriced` included. `--dry-run` default; `--apply` required to write. The nightly pending selects gain `ORDER BY evaluated_at ASC` at `replay-ablation.ts:137` and `:196`, so a capped pass takes the oldest rows first. (§2.1)
- P-3.2 A shared advisory lock (`pg_try_advisory_lock` on one named key) taken by the cron's VTS and active passes, the re-score, and `scripts/b-new-33-factor-backtest.ts`, **on a raw client** from `b75-retention-sweep.ts:161` `createSnapshotSweepClient()` so the session-scoped lock stays on one connection; a second holder refuses and exits non-zero. Proof at Step 3: two processes started together, one holds, one refuses. (§2.1)
- P-3.3 Run order on staging: dry-run → **Langston reads the counts** → apply outside 02:00-04:30Z. The dry-run re-counts warm-only rows against the current B75 manifest and **refuses to apply unless it is 0**. Headroom against the 5,000 cap: ≈ 744 rows a night pending today, so ≈ 4,250 spare. (F4)

**P-4 — OBJ-4: count every correlation skip (F6)**
- P-4.1 One helper `recordCorrelationSkip({ site, symbol, assetClass, reason, intervalMinutes })` called at S1, S3, S4, S5 (separated from real errors: the skip no longer throws), S6a, S6b, S6c, S7 (reason `compute_disabled` or `config_null`) and S8. S2 stays an error. **Fence (Langston):** the set of cases in which a factor reaches `modulatedConfChain` is unchanged — a unit test drives each site and asserts the factor path before and after is identical. (F6)
- P-4.2 **Sink (Langston answer 1: OK):** a new table `correlation_skip_daily` (`day`, `site`, `asset_class`, `symbol`, `reason`, `count`, upsert-increment), migration + rollback in git. Written the same way the emitter writes, fire-and-forget (`void persist(...).catch(...)`, the shape at `factor-ablation-emitter.ts:182`), so a sink failure can never block a trading decision. **Retention in the same commit:** a spec added to the `b75-retention-sweep.ts` table list and a `module_constants` key `correlation_skip.retention_days` seeded 90. **Rows per day:** at most one per (symbol, site, reason) — measured symbols with an ablation row over 12-09 → 12-13: crypto 18-30, xStock 102-161 a day; Step 7 measures the real count. **Alert:** one alert per process per site, the first time that site counts a skip, and one if a sink write fails — never a per-symbol alert (the `#679` treadmill). (F6)
- P-4.3 The held interval rule is not touched (F7).

**P-5 — OBJ-5: no silent defaults (F5, F8)**
- P-5.1 `replay-ablation.ts:258-266`: missing constant ⇒ `addAlert` (`../services/system-alerts.js`, pattern at `b75-cold-liveness.ts:58-72`), skip the delete, run continues; unit test with the constant absent.
- P-5.2 Emitter (round 2, Langston answer 2 — inverted): missing `b67_0_ablation_emit_enabled` ⇒ **alert once per process and keep emitting**; the header at `factor-ablation-emitter.ts:24-25` is updated to say so. Unit test with the row absent: one alert, emits continue.

**P-6 — cleanup that falls out of the read (F8)**
- Delete the duplicate classifier and type (rule 18, `DELETED_COMPONENTS_LOG.md`); fix the stale headers (`replay-ablation.ts:40-57`, `factor-replay-core.ts:38`, `vts-runner.ts:4492-4499`), the stale "active trading is OFF" comment at `replay-ablation.ts:119-124`, and `analytics.tsx:2502`; correct round 1's citation slips (the active pass is `:125-161`, not `:134-155`).

**P-7 — tests**
- Extend `server/tests/unit/b-new-33-factor-replay-core.test.ts`: open / none / ambiguous / past-bound (alert, stays pending); both file keys; precedence and unit conversion with a trade at +0.4 % in the archive (40 → 0.004 → breakeven) and one at +0.6 %; lines `:161` and `:175` moved to `pnl_fraction`; the missing-constant refusals; the skip helper and the `modulatedConfChain` fence.

**UNAUDITED:** none. Every plan item points at a finding above.

---

## 6. Verification plan (Steps 7-8) and the observation window

- **OBJ-1 (a):** open-trade list taken at 03:55Z, then the 04:00Z run, then: every ablation row whose trade was in that list is still `pending`. Result, window and query go on `#1265` and row 152's study-record pointer (KD-186 r4 release condition).
- **OBJ-1 (b) — a positive proof (Langston carry), not an expected zero:** pre-deploy, the count of rows labelled `unreplayable_real_rejected` whose trade later closed (expected non-zero, published as the baseline). Post-deploy, every row that a night left `pending` because its trade was open is followed to the night after its trade closed, and shown to carry an `admitted_*` outcome with `source` set: N of N, **with N > 0 required** — a week with no such row does not pass, it extends the window.
- **OBJ-1 (c):** pending stays under 5,000 each night of the week.
- **OBJ-2:** the four proofs as the scope states them, with the +0.4 % trade traced store → converted → band.
- **OBJ-3:** dry-run counts, applied counts, written = selected, 20-row traced sample.
- **OBJ-4:** the counter table read after a trading day; S4 is expected to show counts the logs never could.
- **OBJ-5:** the unit test, plus a staging run deleting as today.
- **UI:** the Factor Calibration panel (Drift Dashboard tab, Analytics page) in Claude-in-Chrome, before and after, showing won/lost appearing.

**Deploy timing (PM slot rule):** no deploy before B-ENTRY-GATE closes (Dec 15 08:00Z window end, verdict Dec 15 12:00Z); then outside 02:00-04:30Z and 14:30-21:00Z, naming every open window with `--in-window`. The window row below is filed in this commit; its `expected_by`/`review_by` are amended when the deploy lands.

---

## 7. AUDIT AIDS RUN

**Round 2 (2026-12-13).** The aids were not re-run: between `4233818da` and `0ce41d633` the only changed file is `scripts/crew-tooling/compaction-loop.py` (`git diff --stat 4233818da 0ce41d633`), so every component below is byte-identical to the round-1 runs. The round-2 skip census (§3.6) was a hand read of the three callers at `0ce41d633`. **Round-2 data scripts, committed with this file under `scripts/analysis/b_vts_replay_gaps/` (queries and code only, no data):** `b1_join.sql`, `b1_tot.sql` (the join, §3.3) · `b2_rows.sql`, `b2_man.sql`, `b2_extract.py`, `b2_files.py`, `b2_an2.py`, `b2_idpresence.py` (stores, manifest, projection, id presence, §3.4) · `q10.sql` (the 10 unavailable trades) · `q_src.sql` (the table read) · `q_obj3.sql` (round 1's join, kept as the record of why it read 728).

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

System Manual (replay semantics, labels, stores, units — `:12252` area; **and the Factor Calibration population — `admitted_*`, breakeven included — naming its divergence from `FACTOR_CALIBRATION_FRAMEWORK_BRIEF_2026-05-14.md:36`**, Langston answer 6), System Impact Map (B67.0 block `:2162-2204` stale status, `:2166` `pnl_usd` → `pnl_fraction`, and the new writers / lock / table / retention spec), `GOVERNANCE_EXCEPTIONS.md` (**a declared-open row** for the observation window, Langston carry), `DELETED_COMPONENTS_LOG.md`, `RUNNING_ISSUES.md` (`#1265` incl. the warm-read item, `#1266` incl. the S7 gate difference, cross-ref `#596`), `BATCH_CATALOG.md`, `PHASE_HISTORY.md`, `SPRINT_TO_LIVE_PLAN.md` row, memory files, the database map pages for the new table. Judged at Step 10: `ADJUSTMENT_FRAMEWORK.md` (only if the new constants are calibration settings — they are operational bounds, so likely N/A), `CHANGES_AND_FIXES.md`.

---

## 9. Plain-language summary

**What the audit turned up.** The nightly replay that scores the VTS's regime-factor records has been writing down the wrong answer for almost every record. When it checks a record the same night the trade opened, it finds no closed trade and marks the record "rejected" for good — about half the table. When it does find the trade, it reads a copy that never stored the result, so it writes "breakeven, zero profit" — the other half. Not one of the 58,311 records to re-score says won or lost. The real results do exist, in the VTS's own trade files, for both crypto and xStock: they hold the result for 52,544 of the records (90 %). Another 5,357 were entries that expired unfilled — a real outcome, not missing data — 391 belong to trades still open, and 19 records (10 trades) belong to trades that hit the 7-day hold limit when nobody could price them, so they closed with no result — also a real outcome, labelled as its own kind. No record's result is missing outright. Every record matches exactly one trade.

**The plan.** Make the replay wait for a trade to close — with a 10-day alarm, not a cut-off — match by the trade's own id, and read the result from the trade files or the exit archive, never from the empty copy. Re-score the existing records once with a reviewed script that Langston checks in a dry run first, rather than through the nightly queue, which would take about 12 nights. Count every time the correlation collector skips a symbol — nine places, four of which say nothing today — in a small table that survives restarts. Make the replay's delete setting refuse with an alert when its database value is missing, and make the record writer alert (but keep writing) when its switch is missing. None of this changes a trading decision — the xStock correlation factor is record-only, and the replay is an observation path.

REVIEWER: claim-only · (A) DB-matched rows always score zero-profit breakeven / unknown exit because the DB loader's trade carries no net profit; (B) the Factor Calibration win rate counts unreplayable rows in its denominator — name the objects that settle each and the other states they allow · no hit on either. Its one open state for (A), a net-profit key already present in the open-time record, is the data question F2 measured directly (0 of 3,163 recent closed non-twin trades carry any result key in `context`). It also named the active pass's `unreplayable_active_no_signal_id_join` label, now added to §2.1 · re-derived n/a (no hit)
REVIEWER: claim-only · "nine skip points, four silent, on the correlation-collection paths" — name the objects that settle it, what other states are consistent · HIT on the silent count: six silent by its classification. Re-derived at `0ce41d633` (`eval-cycle.ts:1397-1403`, `signal-orchestrator.ts:1986-1991`): every site it listed is in §3.6; the difference is that it counts `:1397` and splits S7's two conditions, and lists S5/S6b as error-reported. No site missed; §3.6 now states the classification · re-derived y
NOT RE-READ (round 1, superseded): the F4 per-class store table and the F6 six skip points — both rewritten in round 2.
NOT RE-READ (round 2, load-bearing, not routed to a second reader): **WARM_ONLY = 0** and the 3,180/3,180 agreement (§3.4) — the dry-run refusal in P-3.3 re-asserts it at apply time; the round-2 join cells (§3.3); the projection table (§3.4).
