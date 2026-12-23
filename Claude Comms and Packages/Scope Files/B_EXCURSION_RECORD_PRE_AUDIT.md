# B-EXCURSION-RECORD — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture

**r1 · 2026-12-23 · NEW Claude (CC-B) · Step 2 of 11 · row 104 (`SPRINT_TO_LIVE_PLAN.md:458` at `f97216b27`; row 99's rule at `:445`; order MASTER_PLAN §2 item 6, KD-218)**
**Scope:** `B_EXCURSION_RECORD_SCOPE.md` r4 at `08987076a`, cleared by Langston (`1585104089648472115` at `80dfa9a21`, readers clause `1585111766428287148` at `08987076a`); conditions 1–6 in scope §7 (`351e41621`).
**Source ref for every code citation:** `origin/migration/aws-supabase` at **`f97216b27`** unless stated. **Staging reads:** `dt-sql` (read-only `dt_reader`), 2026-12-22 ~22:00Z → 12-23 ~02:30Z (staging clock), my own runs; every count below names its population. Every read finished before 02:30Z on 12-23 (the staging clock read 02:24:56Z at the OBJ-6 restatement, the last read).
**Edge-finding method:** loaded (`edge-finding-method` skill, KD-184/224). This batch builds a data-collection record and decides nothing (§10 below).

---

## PREVIOUSLY STATED vs NOW

- **PREVIOUSLY STATED:** paper xStock opened on/after 11-01 = 1,065 (scope OBJ-6). **NOW:** 1,066. **REASON:** the window rolls; one more trade closed between the reads (population: `closed_trades`, `asset_class='xstock_spot'`, `opened_at >= 2026-11-01`, `closed_at` not null, read 12-23 before 02:30Z).
- **PREVIOUSLY STATED:** row-99 rule at `SPRINT_TO_LIVE_PLAN.md:444`, row 104 at `:457` (scope header, at `8760431eb`). **NOW:** `:445` and `:458` at `f97216b27`. **REASON:** lines moved; Langston's condition 3 asks the cites re-stated at this step's ref.
- **PREVIOUSLY STATED:** 23.9 % of xStock symbols would refuse the sided favourable (scope OBJ-1, Langston's figure, median spread against an unnamed stop). **NOW:** see §4.3 — at the **p90** spread against the **p10 stop distance**, per class and per session. **REASON:** condition 5.
- **PREVIOUSLY STATED:** "the horizon and the R grid are set at Step 2 from the measured distribution" (scope OBJ-2.2). **NOW:** horizon cap **168 h**, R grid **0.25 R steps to 5 R, then 6, 8, 10 R** (§4.1). **REASON:** measured time-to-stop.
- **PREVIOUSLY STATED:** the record reads warm and hot through one reader (scope §2a). **NOW:** recommended **hot only**, with the warm backfill out and its reasons stated (§9). **REASON:** A4, A7, A9 and the ratchet.
- **PREVIOUSLY STATED:** paper xStock closed rows = 1,855 (scope OBJ-6). **NOW:** 1,856. **REASON:** the window rolls (same population, read 12-23).
- **PREVIOUSLY STATED:** "404 rows have `closed_at` with no `exit_price`" (scope §7 note). **NOW:** **385** closed rows have no exit price — **every one `close_reason = 'never_filled'`** (166 crypto 07-15 → 12-21, 219 xStock 07-16 → 12-22, all history) — plus **18 open rows** (no `closed_at`); 403 rows in all lack an exit price. **REASON:** the 404 counted every row without an exit price, open rows included; the counts move as trades open and close.
- **PREVIOUSLY STATED:** `avgMFE`/`avgMAE` "are served to `StrategyPerformanceWidget`, mounted on the main Dashboard" (scope OBJ-4 tripwire). **NOW:** they are served **only** by `GET /api/paper/metrics` (`routes.ts:5062`, its only call of `getPerformanceByStrategy` at `:5072`), which no client code calls; the widget fetches `/api/paper/metrics/strategies` (`strategy-performance-widget.tsx:102` → `routes.ts:16240`), which does not call it. **REASON:** traced the widget's fetch at `f97216b27` (fresh-reader r2 lead, re-derived).
- **PREVIOUSLY STATED:** VTS closed 208,505 crypto / 95,557 xStock; opened on/after 11-01 12,751 / 35,845 (scope OBJ-6). **NOW:** 208,513 / 95,620; 12,759 / 35,908 (§9). **REASON:** the window rolls.
- **PREVIOUSLY STATED:** VTS ~1,350 closes a day (scope §6). **NOW:** ~936 a day — 48,667 closed trades opened 11-01 → 12-22, over 52 days (~245 crypto, ~690 xStock). **REASON:** a stated window and population; the scope's figure is not re-derived here.
- **PREVIOUSLY STATED (scope, two places):** xStock bars "stay labelled uncertified until `#707` certifies" (scope §3 provenance row) **and** "xStock bars uncertified under `#707`" as a refusal reason (scope OBJ-2.5). **NOW:** this audit proposes the **label** (A17) and asks Langston to rule. **REASON:** as a refusal it would blank every xStock row until certification, which failed 12-03.
- **PREVIOUSLY STATED (my own first read, earlier this step):** paper time-to-stop n = 256 crypto / 1,066 xStock, censored at 168 h 9.7 % / 11.1 %. **NOW:** n = **191 / 906**, censored **9.8 % / 8.1 %**. **REASON:** the first read included 65 crypto and 160 xStock rows closed with **no exit price** — orders that never filled, so no trade existed to excurse. The record's population is filled trades (§4.1).

---

## 0. What the audit turned up, in one paragraph

The record can be built as **one pure computation plus one job that runs after trades close**, with **no change to how any trade opens or closes** — the one write near those paths is P11's fill-time stamp on the VTS pending-to-open step, which nothing that decides reads. Five things the scope did not know reshape the plan: (1) **no filled paper trade carries its ATR at open on its close record** (A5), so the paper ATR unit refuses until row 103 lands, and paper's stop must come from the open-time `stop_loss`, not `original_stop_price` (A3); (5) the VTS stores no maker fill time, so the window cannot start at placement (A14); (2) the VTS's closed-trade outcome lives in `exit_decision_archive`, which stays hot only **30 days**, so the VTS record must be written inside that window (A4); (3) the warm bar archive is proven complete but has no per-symbol index, so reading one trade's window means downloading and unpacking a whole day or month slice (A7); xStock price snapshots are kept about 30 days (A16); (4) the 1-minute bars for November leave the hot tier around **Dec 31** (A9), so whatever is hot at deploy is what a free backfill gets. Horizon, R grid, spread and coverage distributions are measured below.

---

## 1. The six sources, and which I read

| # | source | read | what it answered |
|---|---|---|---|
| 1 | code at the ref | yes — `vts-trade-persistence.ts`, `vts-runner.ts` close paths, `atr-record.ts`, `paper-metrics.ts`, `b75-rehydrate.ts` header, `b63_counterfactual_audit.py:133-191`, `shared/schema.ts` bar and trade tables, the cron registry's SIM entry | §2, §3 |
| 2 | runtime + database | yes — staging `dt-sql`, all reads §4 | §4 |
| 3 | `SYSTEM_IMPACT_MAP.md` | yes — `closed_trades` close-key section (`:390-398`), the close-path census (`:412-418`), row 125's extract (`:400-406`), the 1-minute bar writer §2.6b (`:553-562`), the node-cron layer §9.10.c (`:1095-1116`) | A1, A4, A8, P5 |
| 4 | `SYSTEM_MANUAL.md` | yes — `:463` (the ratchet), §18.0.1 (`:5923-5927`), `:5916` (the p10 stop distance) | A10, condition 6 |
| 5 | ledger + reports | yes — `RUNNING_ISSUES` (`excursion`: 4 hits; `MFE`/`MAE`: 0; `atr_at_open`: `#602` block `:1215-1224`; `#1061` `:10110-10120`), `BATCH_CATALOG` (0), `CHANGES_AND_FIXES` (B63 `:3638`), completion reports (`B_ATR_BAD_PRINT`, `BATCH_65_2`) | A5, A11 |
| 6 | `bridge/canonical/` | yes — all files, `excursion|\bmfe\b`: **0 hits**; positive control `stop` returns hits in 2 files | the record was never part of the original design (scope §3 already recorded this) |

**Provenance of the dead columns (OBJ-4):** introduced `b568f3a00`, 2025-10-12, Replit era, quoted: *"Add MFE/MAE metrics to paper trading performance, integrate a strategy alert system, and log more detailed telemetry data for signal generation and conflict resolution."* The commit added the four schema lines and the `paper-metrics.ts` reader; **no writer was ever added** (helper census §2, my own `git grep -w "mfe\|mae"` at the ref: only `shared/schema.ts:850-851,1355-1356` outside the reader, the b63 script and `stage-b-validator.ts`). Disposition **(5) disconnected — remove**: the intent (max profit and loss while open) is exactly what this batch builds properly, elsewhere.

**Langston F5, the ruling text (owed by r3):** Discord `1554206772678492382`, 2026-09-28, Langston: *"Capture items are scheduled as if they cost work-time. They cost calendar-time."* (He placed this record early because the ceilings in rows 129/130 cannot be re-derived until it has data.) An earlier review, `1541153375477825557` (2026-08-23), named the b63 forward-walk the correct input *"independently of the realized exit"* and flagged `stage-b-validator.ts:420`'s MFE as **fabricated, keyed on the outcome** — nothing from it may enter this record (it does not; §7).

**The audit aids — what they cannot see (quoted per the step skill):** the code search was done by `git grep` at the ref and a helper census (one reader, one pass, object-handed: the ref and seven questions). `git grep` does not resolve types or aliases, so a symbol re-exported under another name is invisible to it; **files under `scripts/` were searched by text only and their callers not traced**; `scripts/analysis/`, `scripts/batch-verify/` and `scripts/inventory/` (40 files touching the bar or snap tables) were not censused because this batch neither changes nor depends on them; non-TypeScript code (Python, shell) was text-searched only; the live server crontab and systemd units are not in the repo.

---

## 2. Census — every hop the record touches (§9.5(a), entry points first)

### 2.1 Entry points that produce a closed trade (enumerated first, repo-wide, tests excluded)

**Paper (`closed_trades`)** — the list below has seven entries; SIM `:415` counts six close paths and names the hard reset separately as an eighth writer (the two pending-maker transitions count as one path there). Re-derived by the helper at the ref: `_closePositionBody` (`active-execution-engine.ts:6638`) via `closePosition`, reached from the monitor timer (`:2192`, first pass `:2205`), the outage booker (`:3305`, boot recovery `:2182`) and `forceClosePosition` (`:2419`, from `active-portfolio-manager.ts:456` ← engine stop, operator close, close-all); `closePaperXstockTrade` (`storage.ts:3657`); `closeStaleRecordAtReferenceBody` (`active-engine-service.ts:570`, inside every engine stop); the maker drop (`active-execution-engine.ts:3201`, `never_filled`); the two pending-maker transitions (`storage.ts:3464`, `:3611`, cancel arm); the hard reset (`storage.ts:922`, `hard_reset`, no price).
**VTS (`vts_open_trades`)** — exactly **one** statement sets `closed_at`: `markOpenTradeClosed` (`vts-trade-persistence.ts:258-265`). Its callers: `finishVtsClose` (`vts-runner.ts:3642`), `closeVtsTradeUnpriced` (`:3713`), never-filled pending and maker drops (`:3909`, `:3996`), the twin close (`:4447`), the shadow close (`:4785`) — all inside `runPhase10SimulationCycle`, started by `startAutonomousSimulation` (`:6487` first run, `:6512` interval). **Writers of the table, complete** (`git grep` at the ref, my own read of `vts-trade-persistence.ts`): INSERT `:191`; UPDATE `:249` (pending → open), `:260` (close), `:295`/`:338` (weekend suspend/restore); DELETE only in `server/scripts/b75-retention-sweep.ts:271` (after `closed_gc_retention_days` = 365, my read). **No statement updates `stop_loss`, `entry_price` or `take_profit` after insert** ⇒ the VTS row's stop IS the entry-time stop.

⇒ **Design consequence (P4):** the record does not hook any of these paths. It reads the two tables after the fact. That is the only design under which no close path changes, and it is what makes the row-99 class outcome-neutral (§8). (P11's column write in `markPendingMakerFilled` is on the pending-to-open step, not a close path, and is write-only; §8 names it.)

### 2.2 Who writes, reads, mutates, deletes and schedules — per object the record depends on

| object | writes | reads (relevant) | mutates | deletes | schedules |
|---|---|---|---|---|---|
| `crypto_spot_ohlc_1m` | **one** writer: the OHLC batch writer's 5 s flush (`ohlc-batch-writer.ts`; SIM §2.6b `:553-562`) | VTS runner, freshness, drift dashboard, `b70-b62-relabel-runner.ts:125`, capacity gate `:593` | the same writer, arrival-ordered overwrite (`arrived_at <= incoming`) | the partition sweep (monthly children, 30-day hot) | 5 s flush timer, `startBatchWriter()` at `passive-archive-bootstrap.ts:248`; the crypto archiver at `:284` |
| `xstock_spot_ohlc_1m` | **one** writer: `writeXstockProjectionAttempts` → `apply_xstock_bar_revision_flush` (SIM `:561`) | scanner, OHLC aggregator, cache, replay, freshness | **revisions**: a newer arrival rotates `winning_revision_id` and bumps `projection_generation` (migration `2026-10-14-b-xstock-bar-availability-capture.sql:340`) | partition sweep | the equity archiver, `passive-archive-bootstrap.ts:264` |
| `*_spot_ticker_snap` | the ticker writer (`ticker-batch-writer.ts`) | many (helper §5) | none found | sweep (30-day hot) | archiver bootstraps |
| `closed_trades` | §2.1 | metrics, extracts | `updateClosedTrade` (`storage.ts:3410`, generic), `mergeClosedTradeMetadata` (`:3689`) | `deleteAllClosedTrades` (`:4529`, operator routes), `deleteClosedTrade` (`:4542`, unclosed only) | engine timers |
| `vts_open_trades` | §2.1 | row 125 extract, name resolver | §2.1 | retention sweep 365 d | VTS cycle |
| `exit_decision_archive` | VTS close (`vts-runner.ts:3458` ATR build, `archiveVtsExit` at `:4659`, `:3721`) and the paper close | row 125 extract | none found | archived and dropped at **30 days hot** (my read, `data_lifecycle`) | — |

**Two or more schedulers over one object:** the bar tables have one writer and one sweep — the sweep only drops whole children older than the window, so it cannot race a read inside the window. The record's own job adds a reader, never a writer, to every object above. ⇒ **No mutual-exclusion check is owed on the inputs.** The record's own table has one writer (the job) — P5 states its single-runner rule.

---

### 2.3 Every place a position's price is observed (OBJ-1's census), per lane and class

| where | paper crypto | paper xStock | VTS crypto | VTS xStock | durable? usable by the record? |
|---|---|---|---|---|---|
| entry fill | `closed_trades.entry_price` | same | `vts_open_trades.entry_price` | same | yes — the R denominator's anchor |
| exit fill | `closed_trades.exit_price` | same | the VTS row's exit price | same | yes — the window's end, never an excursion |
| 1-minute bars (last-trade prints) | `crypto_spot_ohlc_1m` | `xstock_spot_ohlc_1m` (revised, A8) | same as paper | same as paper | yes — **the record's price path** |
| ticker snaps (bid/ask) | `crypto_spot_ticker_snap` (whole months) | `xstock_spot_ticker_snap` (~30 days, A16) | same | same | yes — the spread and the snap-bid bound |
| exit-decision archive | `state_snapshot.priceSource` only | same | `makerLimitPrice`, `originalStopPrice` | same | no price path: the price keys in one hour of 12-22 rows are those three only (DB read 12-23) |
| `highWaterMark` on the paper open record | set to the entry price at open (`active-execution-engine.ts:8868`, *"retained for legacy dashboards; no longer consumed by exit logic"*) | same | — | — | no — not moved after open on this path; not an excursion |
| per-tick prices the TEC exit monitor and the VTS cycle read | in memory | in memory | in memory | in memory | no — not persisted per tick (mechanism stated from the design, not cited line by line here) |

⇒ the record's only usable price path is the bars, bounded by the snaps — which is the scope's design. **`highWaterMark` finding, disposition 1 (folded in):** it looks like a dead excursion-shaped field of the same kind as `mfe`/`mae`; P7a's Step-3 census reads its readers, and removes it with `mfe`/`mae` if none survives, or records the reader if one does (**UNAUDITED** until that census).

---

## 3. Findings

**A1 — The record needs no change to any close path.** Every input is durable after the close: the trade row (§2.1), the bars (§2.2), the snaps, and for the VTS the archive row. *(Falls out: P4, §8.)*

**A2 — The VTS is long-only; paper is all longs.** Paper: `side='buy'` on 944/944 crypto and 1,856/1,856 xStock closed rows (12-23). VTS: `vts_open_trades` has no side column; the pending-maker evaluator is called with `side: 'buy', // VTS trades are long-only by construction` (`vts-runner.ts:3975`) and the entry direction is `'BUY'` (`:6322`). ⚠️ `vts-service.ts:1148` can derive `'SELL'` for a replay when take-profit is not above entry — a replay path, not a VTS trade, but it means long-only is a convention, not a constraint. *(Falls out: P2 refuses `side_not_long` rather than mirroring a short it was never tested on.)*

**A3 — The entry-time stop is `closed_trades.stop_loss`; `original_stop_price` is NOT an open-time value.** `stop_loss` is written once, at open, from the carried stop (`active-execution-engine.ts:8694`, `stopLoss: _carriedStop`, #1250: "the plan unless re-based"); no update to `closed_trades` names it (`storage.ts:922`, `:3410`, `:3464`, `:3611`, `:3657`, `:3689` read at the ref). **`original_stop_price` is written AT CLOSE** (`:6620`) from the TEC's trailing state (`:6458`), and that state is seeded from `position.originalStopPrice ?? stopLoss` (`:5042-5050`) — the position's stop, which the trailing logic ratchets (`:5329-5333`). After a restart the seed can therefore be a ratcheted stop. Measured: present on 586/944 crypto and 274/1,856 xStock rows; equal to `stop_loss` on every row where both exist (0 differ) — consistent with no restart-ratchet case in the data, not proof one cannot occur. **Restored records** (`trade-record-restore.ts:151`) copy `position.stopLoss`, which may be ratcheted; flagged by the `record_restored_from_position` column — **0 of 191 / 906** filled trades since 11-01 (column confirmed present). *(Falls out: P2 reads `stop_loss` only, stamps `stop_source='closed_trades.stop_loss'`, and refuses `restored_record`.)*

**A4 — The VTS outcome lives in `exit_decision_archive`; its ATR and stop live on the trade row; half the rows are shadows.** `trade_id` joins `vts_open_trades.id` on 482/482 xStock and 148/148 crypto archive rows captured since 12-20. `vts_open_trades` alone cannot tell a never-filled pending maker from a filled trade (`markOpenTradeClosed` sets `state='closed'` either way, `vts-trade-persistence.ts:260-262`). **One day split (closed trades opened 12-15):** crypto 22 real + 54 shadow, xStock 177 real + 155 shadow (`context ? 'shadow'`); the archive covers **17 of 22 and 133 of 177 real trades (77 % / 75 %) and 0 shadows**. `context.atrAtOpen` is present on 408 of 408 rows that day, so the VTS ATR needs no archive. The archive's earliest VTS row is 11-01 (crypto) / 11-02 (xStock): the November partition is still hot. *(Falls out: P2/P4 — the VTS population is non-shadow rows; shadows are written as refusals `not_a_vts_trade`; a real row with no archive row refuses `outcome_record_absent` (~25 %, which Step 3 splits into never-filled vs missing); ATR from `context.atrAtOpen`.)*

**A5 — No filled paper trade carries its ATR at open on the close record.** `metadata ? 'atr_at_open'` on trades opened 11-01 → 12-22, split by whether they filled: **filled 0 of 191 crypto, 0 of 906 xStock; never-filled 65 of 65 and 160 of 160** (98 of those 160 hold `0`, the old `?? 0` write, `RUNNING_ISSUES.md:1224`). So the stamp survives only on orders that never became trades. The ATR at open **does** exist for some filled trades on the paper exit-archive row (`state_snapshot.atrAtOpen` > 0 on 44 of 91 crypto, 198 of 474 xStock closes since 11-24, the archive's hot window) — but that row is keyed by the **position** id, not the trade record's id (verified on three 12-22/23 rows; the match is only by symbol + exact close time). This is the `#602` family, and **row 103's P4d (`mergeAtOpenInputsIntoClosedTrade`, mine, held at Step 6) is the fix that writes it onto the filled record.** Not a new finding — a cross-reference, with a sharper number. *(Falls out: P2 — ATR fields read the record's `atr_at_open` only, treat absent **or ≤ 0** as absent, and refuse `atr_at_open_absent`; **until row 103 deploys, the ATR unit refuses on every filled paper trade** and the R unit carries paper alone. A symbol-plus-timestamp join to the archive is not proposed: it is not an identity (KD-25), and row 103 is the honest source. A second ATR computation here would duplicate the MCE's.)*

**A6 — The bar window has partial edges.** The bar holding the entry instant contains prices from before entry, and the bar holding the exit contains prices after it. b63 keeps bars that begin strictly after the entry second (`get_forward_bars`, `if b[0] > start and b[0] <= end`, `b63_counterfactual_audit.py:139`) up to entry plus a fixed horizon (`end`, `:136`), not up to the trade's real exit — it replays its own exit. *(Falls out: P2 — the life window is the bars wholly inside [fill, exit]; the two edge minutes are counted as unobserved, and a trade with no whole bar refuses `shorter_than_one_bar`.)*

**A7 — The warm bar archive is proven complete, and it is expensive to read.** `b75-rehydrate.ts:30-36` warns that copies made 05-06 → 10-16 *"may be missing rows inside each day"* and that only `completeness_basis = source-count-matched` is proven. **Measured (`data_archive_manifest`, 12-23, before 02:30Z): every warm 1-minute bar object is `source-count-matched`** — crypto 7 objects, 919 MB compressed, 23.7 M rows, 04-28 → 10-31; xStock 26 objects, 1,073 MB, 25.2 M rows, 04-30 → 10-31; no cold or unproven object. So the warning does not bite on these tables. **The cost is the reader:** objects are whole-day or whole-month gzipped JSON-lines slices that the rehydrate tool downloads and streams one file per slice (`b75-rehydrate.ts:21-28`) — nothing in that tool or the manifest addresses a single symbol inside a slice, so one trade's seven-day window needs the whole object downloaded and unpacked. *(Falls out: §9.)*

**A8 — Bars arrive late, and xStock bars are revised.** SIM §2.6b: 5 s flushes, arrival-ordered overwrite; xStock rotates `winning_revision_id` on a newer arrival. The 2026-11-16 outage **dropped up to 132,466 bar rows as permanent** (SIM `:562`, `#1259`), so a hot-tier gap can also be a lost write. *(Falls out: P4 settle delay; P2 coverage field cannot tell no-trade from a lost write, so it is labelled "bars present", never "venue printed".)*

**A9 — November's bars leave the hot tier around Dec 31.** Hot retention is 30 days with monthly children that drop whole (scope §2a); no November warm object exists yet (manifest max 10-31, A7). Row 104 cannot deploy before row 100. ⇒ **whatever is hot at deploy is what the free backfill gets; every earlier month needs the warm reader.** *(Falls out: P6 — the cost of the warm-OUT recommendation is stated there, not hidden.)*

**A10 — §18.0.1 and the record.** The rule reaches the record (*"is recorded"*, `SYSTEM_MANUAL.md:5925`); the raw columns stand on row `3n`'s printed-with-age basis (`RUNNING_ISSUES.md:6542`). *(Falls out: P1 sided columns; P8 Step-10 text written as a resolution, condition 6.)*

**A11 — b63's MFE-before-stop inconsistency (Langston condition 2) is real.** `b63_counterfactual_audit.py:149-153`: `mfe_price = max(mfe_price, H)` runs **before** `if L <= stop`, so a bar that touches the stop also credits its high to MFE, while the comment at `:152` declares adverse first. *(Falls out: P2 + test T4.)*

**A12 — The paper-metrics MFE/MAE fields reach no screen.** Re-checked at `f97216b27`: `paper-metrics.ts:224-225, 262-267, 285-286` build them inside `getPerformanceByStrategy`, whose one caller is `GET /api/paper/metrics` (`routes.ts:5072`, route `:5062`). The client never calls that route: `StrategyPerformanceWidget` fetches `/api/paper/metrics/strategies` (`strategy-performance-widget.tsx:102` → `routes.ts:16240`), which does not call it; `client/` has 0 lines for `avgMFE|avgMAE|\.mfe\b|\.mae\b` (positive control `winRate|totalTrades` in the widget: 3 lines). *(Falls out: P7.)*

**A13 — Reads on the shared database pool are not free.** Langston's spread census on 12-23 raised `db-pool-wait` on `dawntrader_main` (`6885d90b`, 24 waits over 1 s, longest 1,067 ms, `maxWaitSite` the ticker-snap query); two of his wider windows hit the statement timeout. My own coverage scans hit it too (§4). *(Falls out: P5 — the job's pool choice is the one design call put to Langston.)*

**A14 — The VTS records no maker fill time; paper does.** `markPendingMakerFilled` sets only `state='open', updated_at=NOW()` (`vts-trade-persistence.ts:247-257`); `opened_at` is the placement time, and the in-memory trade carries no fill timestamp either. A resting buy sits below the market until it fills, so a window started at placement would credit favourable excursion from **before the trade existed** — optimism again. Paper maker fills stamp `metadata.paperMakerTerminal` with `filledAtMs` (`storage.ts:3447-3449`). *(Falls out: P2 window starts at the fill: paper from `filledAtMs`, else `opened_at` for a taker; VTS from P11's new stamp going forward, and for older rows from the first bar after placement whose low reached the limit, labelled `fill_time_basis='bar_through_limit'`.)*

**A15 — VTS twins and shadows have no exit-archive row, and `atrAtOpen` is optional on the type.** Twins write none (`vts-runner.ts:3703-3712`, `:4436+`); shadows do not archive (`:4703`, measured 0 of 209 on 12-15) and carry a stand-in ATR (`:1178`); `atrAtOpen` is optional on the type (`:885`) though present on every row measured. The VTS trailing logic ratchets the stop **in memory** (`:4278`, `:4969`), not in the row, so the stored stop is the entry-time stop and the stop that governed the exit can differ; `bootstrapOpenTradesFromMemory` (`vts-trade-persistence.ts:476-520`) can insert in-memory, possibly ratcheted, values when the table has no open non-shadow rows — a rare restart edge the record cannot detect. *(Falls out: P2 — shadows and twins are refusals `not_a_vts_trade`; ATR absent or ≤ 0 ⇒ ATR fields refuse; R is measured against the entry-time stop by definition, and the residual is stated in §16.)*

**A16 — xStock price snapshots are kept about 30 days; crypto keeps whole months.** `xstock_spot_ticker_snap` is partitioned by day and its oldest child is `_2026_11_23` (first row 11-23 01:15Z); `crypto_spot_ticker_snap` keeps a monthly November child (first row 11-01 00:00Z) plus daily December children (catalog read 12-23). So for xStock trades whose life lies before 11-23 the per-symbol spread and the snap-bid bound do not exist, while their bars do. *(Falls out: P2 — refusal `snaps_not_retained` on the spread and snap-bid fields only, distinct from `no_snaps_for_symbol`; P4 computes the spread fields at the first pass, inside retention, so steady-state rows are unaffected.)*

**A17 — The scope says two different things about uncertified xStock bars.** Its provenance row says the xStock record "stays labelled uncertified until `#707` certifies"; OBJ-2.5 lists "xStock bars uncertified under `#707`" as a refusal reason (delta block). `#707` certification failed 12-03 (scope §3, Langston r2). As a refusal, every xStock row on both lanes would refuse until it certifies. *(Falls out: P1/P2 — proposed: compute the xStock row and stamp `xstock_bar_certification` (`uncertified` until `#707`), with the projection generation and revision digest already on the row; **ruling 6 for Langston.**)*

---

## 4. Measurements

### 4.1 Time to stop, and the horizon cap (condition: "set the cap from the measured distribution")
**Object:** for each trade, the first 1-minute bar wholly after the entry minute whose `low ≤` the entry-time stop, searched for 168 h. **Population — paper:** every paper trade opened 2026-11-01 → 12-22 that **filled** (`exit_price` not null) and has a stop: crypto **191**, xStock **906**. Positive control on the population: the same predicate counted by a separate query returns 191 / 906; the 65 / 160 difference from OBJ-6's 256 / 1,066 is exactly the rows closed with no exit price, and **every one of them has `close_reason = 'never_filled'`** (measured; no `hard_reset` or other priceless close in the window). **Population — VTS:** a sample, closed trades opened 12-08 → 12-14 that have a VTS archive row (so they filled): crypto **120** (random by id hash), xStock **79** (60 sampled per day on four days, 79 of 240 had an archive row — the rest are taken to be unfilled pending orders, INFERRED from A4, not measured). Read 12-23 before 02:30Z, by day, statement timeout 1 min.

| lane · class | n | stop touched within 168 h (of all n — a trade under 168 h old counts as not yet touched; the censored table below uses only trades 168 h old) | time-to-stop p50 | p75 | p90 | p95 |
|---|---|---|---|---|---|---|
| paper crypto | 191 | 172 (90.1 %) | 10.9 h | 40.9 h | 84.0 h | 102.6 h |
| paper xStock | 906 | 783 (86.4 %) | 3.0 h | 18.9 h | 61.1 h | 95.8 h |
| VTS crypto (sample) | 120 | 77 (64.2 %) | 13.5 h | — | 63.7 h | — |
| VTS xStock (sample) | 79 | 77 (97.5 %) | 2.2 h | — | 30.9 h | — |

**Censored share at candidate caps** (paper, among trades opened at least that long before 12-23 00:30Z, the scan's start):

| cap | crypto | xStock |
|---|---|---|
| 24 h | 44.0 % (84/191) | 26.5 % (238/899) |
| 48 h (b63's) | 27.2 % (52/191) | 20.5 % (179/875) |
| 72 h | 20.0 % (38/190) | 16.9 % (148/875) |
| **168 h** | **9.8 % (18/184)** | **8.1 % (66/818)** |

**Chosen: 168 h**, stored on every row. The percentiles above are of trades that **touched** the stop; the honest statement is the censored share — **8.1–9.8 % of paper trades and 2.5 % of the VTS xStock sample never touch inside 168 h**. **VTS crypto is the exception: 35.8 % of its sample never touched the stop inside 168 h**, because its stops are wider (median 4.35 % of entry against paper crypto's 2.76 %, §4.3). That is not lost data — a censored row still carries its whole 168 h path and every R level reached in it; it only lacks the stop time. Doubling the cap for one lane would hold every VTS crypto record pending two weeks. **Proposed: one cap, 168 h, with the censored share reported per lane and class by every reader. Langston to rule if he prefers a per-lane cap.**

**R grid:** 0.25 R steps from 0.25 R to 5 R, then 6, 8, 10 R (23 levels), stored as a version tag on the row. Basis: the target geometry in use spans about 1–3 R (`strong_bull_trend` is a 6 ATR target against a 3 ATR stop, R = 2.00, `RUNNING_ISSUES.md:10241`) and the ceilings rows 129/130 will test reach toward 4–6 ATR; the grid covers both with headroom. It is a collection grid, not a threshold.

### 4.2 Print coverage over [entry, exit] (condition 1)
**Object:** bars present ÷ whole minutes in [entry, exit] (A6 window), per paper trade. **Population:** the 191 / 906 filled paper trades of §4.1 (1 crypto and 26 xStock are shorter than one whole bar and drop out). xStock split by session: minutes inside 14:30–21:00Z Mon–Fri vs the rest, each side counted only when the trade had ≥ 30 such minutes.

| class | trades | p10 | p25 | median | p90 | trades below 0.5 |
|---|---|---|---|---|---|---|
| crypto | 190 | 0.20 | 0.39 | 0.60 | 0.99 | 70 (36.8 %) |
| xStock, whole life | 880 | 0.12 | 0.34 | 0.88 | 1.00 | 276 (31.4 %) |
| xStock, regular-session minutes | 525 | 0.68 | — | 0.99 | — | — |
| xStock, off-session minutes | 429 | 0.003 | — | 0.16 | 0.97 | — |

Zero bars in the whole life: 1 crypto, 6 xStock (→ `no_bars_in_window`). **Reading it:** in the US regular session the xStock tape is almost complete; off-session the median trade sees **one bar in six minutes**, and the bottom tenth sees almost none. Crypto's thin tape is spread across symbols (day-level census: Langston 12-18, median symbol printing 149 of 1,440 minutes, scope §7; my 12-22 read, 204). **This is the third bias leg, and it points the same way as the other two: an unseen minute can hold an unseen stop touch.** The row's coverage fields carry it, and `stop_untouched_low_coverage` is set below the class p10 here (crypto 0.20, xStock 0.12) — a starting cut, versioned, re-read at Step 7. *(Coverage counts bars our writer stored; it cannot tell a minute with no trade from a lost write — A8.)*

### 4.3 Spread, and the refusal rate at p90 (condition 5)
**Object:** per symbol, the 90th percentile of `(ask − bid) / mid` over one hour of ticker snaps (`bid > 0`, `ask ≥ bid`, ≥ 5 snaps). One-hour slices (Langston's sizing note). **Comparator:** the p10 stop distance as a share of entry price (`SYSTEM_MANUAL.md:5916`'s term), measured per class over all paper closed trades (crypto **0.81 %**, n 944; xStock **0.44 %**, n 1,856) and VTS closes since 12-01 (crypto 2.55 %, n 4,851; xStock 0.61 %, n 15,157).

| class · hour (12-22) | symbols | snaps | p90 spread: median symbol | 90th-pct symbol | max | symbols with p90 > paper p10 stop | > paper median stop |
|---|---|---|---|---|---|---|---|
| crypto · 15:00Z | 290 | 16,008 | 0.21 % | 0.82 % | 14.3 % | **30 (10.3 %)** | 6 (2.1 %) |
| xStock · 15:00Z (US regular session) | 468 | 332,538 | 0.20 % | 0.61 % | 12.2 % | **76 (16.2 %)** | 12 (2.6 %) |
| xStock · 03:00Z (off-session) | 211 | 35,224 | 1.14 % | 6.38 % | 25.2 % | **164 (77.7 %)** | 97 (46.0 %) |

**Reading it:** in session, about one symbol in six (xStock) or ten (crypto) has a p90 spread wider than a tight stop, so the sided favourable refuses `bound_exceeds_signal` there. **Off-session xStock is a different world: three in four symbols refuse.** The bracket's coverage is therefore thinnest exactly where the spread bias is biggest, as Langston predicted; rows 129/130 must report the refused share beside any fit, per class and per session. Paper xStock opens: **897 of 1,856 (48.3 %)** of all closed xStock rows (the 219 never-filled included) opened inside 15:00–20:59Z — whole hours approximating the 14:30–21:00Z session of §4.2 — so roughly half the xStock record sits in the off-session regime. *(Symbol counts are the instrument's population — a symbol with under 5 snaps in the hour is absent, not tight.)* (Langston's Saturday 12-19 window returned 0 xStock symbols with the same predicate — a result, not a control; the non-zero weekday rows are what show the query can see symbols.)

**Across the backfill window (OBJ-1's verification): one hour a week, every Tuesday the snap table still holds** (crypto from 11-03, xStock from 11-24, A16). Same predicate; "density" = snaps per symbol in the hour (median symbol); spread columns are the median across symbols of each symbol's p50 and p90.

| class · hour | weeks | symbols (range) | snaps/symbol/hour, median | median spread (p50), range | p90 spread, median symbol, range | p90 > paper p10 stop | p90 > VTS p10 stop (crypto 2.55 %, xStock 0.61 %) |
|---|---|---|---|---|---|---|---|
| crypto · 15:00Z | 8 (11-03 → 12-22) | 150–371 | 20.5–30 | 0.128–0.168 % | 0.207–0.270 % | 10.0–14.0 % of symbols (15/150 … 52/371) | 1.3–4.0 % (2/150 … 13/326) |
| xStock · 15:00Z (regular session) | 5 (11-24 → 12-22) | 468–469 | 737.5–768 | 0.117–0.159 % | 0.196–0.257 % | 16.2–22.4 % (76/468 … 105/469) | 9.0–12.8 % (42/469 … 60/469) |
| xStock · 03:00Z (off session) | 5 | 211–296 | 39–58 | 0.955–1.832 % | 1.140–2.483 % | 77.7–85.8 % (164/211 … 254/296) | 69.2–80.7 % (146/211 … 239/296) |

**Positive control:** the 12-22 rows of this sample reproduce the single-hour table above exactly (crypto 290 symbols, 16,008 snaps, 30 over the p10 stop; xStock 468 / 332,538 / 76; off-session 211 / 35,224 / 164). **Population limit:** one hour per week per arm (18 slices), weekday Tuesdays only; a weekend or a different hour is not sampled.

### 4.4 The both-touched bar, and the tie-break flip share
**Object:** trades whose first stop-touching bar is also their first bar touching the trade's own take-profit (both inside 168 h). **Population:** the 191 / 906 filled paper trades. **Result: 0 crypto, 0 xStock.** Trades where the target was touched before the stop or with no stop: 48 crypto, 180 xStock; trades where both were touched within 168 h: 76 crypto, 429 xStock. **Control that the comparison can see a near-tie:** the smallest stop-to-target gap is **1 minute** (xStock; next 3, 9, 10) and 64 minutes (crypto) — adjacent bars are distinguished, so a same-bar case would have shown. **Limit, stated:** this is at the trade's target only. The R grid's low levels (0.25 R, 0.5 R) sit much nearer entry and will be decided inside stop bars more often; that share is **not measured here** — Step 3's first backfill run reports it per level, and the row keeps the per-level `decided_in_ambiguous_bar` flag so the flip share can always be computed. **Snap-bid disagreement (condition 1, second half) is likewise first measured by the job itself;** its fields exist from the first row.

### 4.5 ATR at open on the paper close record (A5)
| week (Mon) | crypto with / total | xStock with / total |
|---|---|---|
| 10-26 (Nov 1 only) | 0/2 | — |
| 11-02 | 3/14 | 31/152 |
| 11-09 | 6/38 | 6/82 |
| 11-16 | 16/60 | 19/238 |
| 11-23 | 7/40 | 10/113 |
| 11-30 | 7/26 | 32/145 |
| 12-07 | 12/43 | 16/121 |
| 12-14 | 13/32 | 35/173 |
| 12-21 (partial) | 1/1 | 11/42 |
| **of which filled** | **0 / 191** | **0 / 906** |
VTS: `atrAtOpen` present on 630/630 archive rows since 12-20.

### 4.6 Read cost
**Object:** one trade's seven-day bar read, the shape the job runs, `EXPLAIN (ANALYZE, BUFFERS)` on staging 12-23 before 02:30Z, `dt_reader` (statement timeout 1 min). **xStock: 1,089 ms, 1,862 pages read from disk** (one symbol, Dec 10–17); **crypto: 213 ms**, 435 pages. Both use the partition's `(symbol, interval_begin)` unique index. **Volumes** (closes per day, from §4.3's populations): paper ~5 crypto + ~20 xStock; VTS ~245 crypto + ~690 xStock (closed trades opened 11-01 → 12-22 over 52 days, §9; delta block). ⇒ **paper is trivial; the VTS is roughly 15 minutes of database time a day if each trade is read cold and alone** — which is why P3 groups trades by symbol, P5 runs on a connection of its own with a budget, and Step 7 watches the pool. The warm reader's cost is in A7 and §9. *(Two of my own wide audit reads hit the 1-minute statement timeout today and were re-cut by day; Langston's spread census raised `db-pool-wait` `6885d90b` — A13.)*

---

## 5. Langston's six conditions, answered

1. **Print coverage:** stored per row. **Measured on paper only (§4.2); not measured for the VTS here** — the VTS reads the same bar tables, so its coverage turns on symbol and session, not lane, and paper's distribution is the proxy until Step 3's first run reports it per lane. The `stop_untouched_low_coverage` cut uses the class p10 and is re-set per lane from that run. (`bars_in_life`, `minutes_in_life`, and for xStock `regular_session_bars` / `regular_session_minutes`); distribution per class in §4.2 beside the spread bound in §4.3. "Stop never touched" is qualified on the row by coverage: `stop_untouched_low_coverage` when coverage is below the class's p10 (§4.2), so a reader cannot treat a thin-tape "never touched" as a clean one. **The ticker-snap bid series as the adverse-side bound:** P3 computes, over the same window, the minimum snap **bid** and whether it crossed the stop (`snap_bid_min`, `snap_bid_crossed_stop_at`). Where the bars say "untouched" and the bids say "crossed", the row says so (`stop_touch_disagreement`). Its rate is first measured by the job's backfill run and reported at Step 7 (§4.4 says why it is not measured here). *(Snaps are change-driven for xStock, polled for crypto — P1's `snap_cadence` records which.)*
2. **No inherited inconsistency:** P2 credits the favourable extreme of a bar only if that bar does not also touch the stop under the adverse-first reading; the bar's high is kept in a separate `mfe_if_favourable_first` field so both readings exist. Test T4 pins both (A11).
3. **Plan upkeep:** at Steps 10/11 the running-plan update is MASTER_PLAN through PM; I do not edit `SPRINT_TO_LIVE_PLAN` row 104 (`:458` at `f97216b27`). Row 99's rule is `:445`.
4. **Units:** the sided subtraction happens **in price** — `spread_p90_price = spread_p90_frac × entry_price` — and the sided price pair is then divided by the same denominators as the raw pair, giving sided R and sided ATR. The spread is stored as a fraction of mid, in price, in R and in ATR (§6 column list), so every unit has its raw pair, its sided pair and the spread that separates them. ATR-unit fields refuse together when the ATR at open is absent (A5).
5. **Refusal rate at p90, per class, against the p10 stop:** §4.3 gives it in the same shape as the 23.9 % it replaces — the share of **symbols** whose p90 spread exceeds the class's p10 stop distance: crypto 10.3 %, xStock 16.2 % in session and **77.7 % off session** on 12-22, and across eight/five weekly hours 10.0–14.0 %, 16.2–22.4 % and 77.7–85.8 % (§4.3). **Against the VTS's own p10 stop** (crypto 2.55 %, xStock 0.61 %) the shares are 1.3–4.0 %, 9.0–12.8 % and 69.2–80.7 %. ⚠️ **Stated narrowly:** the per-TRADE `bound_exceeds_signal` rate also depends on each trade's own favourable excursion, which only the record produces. It is reported per class and session from the first backfill run at Step 7, beside this symbol-level figure, as the scope's readers clause requires.
6. **The third §18.0.1 case as a resolution:** P8's Step-10 text reads: *a recorded price path is neither a midpoint estimate nor a transactable side. The sided column is the §18.0.1-compliant recorded figure; the raw column is the print, standing on row `3n`'s printed-with-age basis. A level, gate or fit reads the sided column.*

---

## 6. OBJ-3 — each consumer's need, mapped to a field

| consumer | needs | field(s) |
|---|---|---|
| rows 129/130 (target geometry, the ceiling re-derivation) | reach before the stop, in R and ATR, honest | `first_reach_at[R]` and `first_reach_at_sided[R]` (per grid level), `mfe_before_stop_{price,r,atr}` and their `_sided`, `censored_at_horizon`, `horizon_hours`, `ambiguous_bar_count`, per-level `decided_in_ambiguous_bar` |
| `#1061` (floor and ceiling in different units) | both units on one row | every excursion in R and ATR |
| the ratchet (`PHASE_19_PLAN.md:582`) | no pooling across the enum deploy or an epoch | `opened_at`, `calibration_epoch` (read from `module_constants` at write), `enum_population` = `pre_enum` / `post_enum` by opened-at vs deploy B 2026-10-06 |
| the readers clause (scope OBJ-1) | the sided pair, labelled a **lower bound on reachability**, never the raw; rows 129/130 report the **raw/sided bracket**; a fit reports both **p90 and median** | `*_sided` columns; `basis`; `bound_exceeds_signal` refusal; the reporting duties go into P8's System Manual and `ADJUSTMENT_FRAMEWORK` text |
| any honest reader | how much was seen | `bars_in_life`, `minutes_in_life`, session split, `edge_minutes_unobserved`, `stop_source`, `atr_source`, `bar_tier`, xStock `projection_generation_min/max` + revision-id digest |
| row 4 F-E (the reach fit) | same as 129/130 | same |
| description (dashboards later) | raw path | raw columns, labelled description-only |

Population labels carried on every row: `lane` (vts/paper), `asset_class`, `symbol`, `strategy`, `regime` (at entry, from the trade row), `mode`, `opened_at`, `fill_at` + `fill_time_basis`, `closed_at`, `close_reason`. **Closed / priced / open (scope §7 note):** only closed rows get a record. All 385 closed rows without an exit price are `never_filled` (delta block); each is written as a refusal `never_filled`. A closed row with no exit price and any other reason (the hard reset can produce one, `storage.ts:922`; 0 exist today) refuses `no_exit_price`. Open rows (18 today) get no record until they close. So the three populations stay separate and every closed row is accounted for.

---

## 7. OBJ-4 — the dead columns, census at the ref

- **State written:** none — no writer of `mfe`/`mae` exists (provenance §1). **Readers:** one explicit, `paper-metrics.ts:262-267` (`parseFloat(t.mfe || '0')`, a false 0.00 for "unknown"), served at `:285-286` through `getPerformanceByStrategy`, whose only caller is `routes.ts:5072` inside `GET /api/paper/metrics` (`:5062`). The client calls the sibling routes (`/paper/metrics/strategies`, `/portfolio`, `/earnings-chart`, `/history`, `/earnings`) and **not that one**; 0 client lines name either field (A12). Whole-row `select()` reads of `trades`/`paper_trades` return the columns but never name them. **Database views:** all 5 views (`pg_views`, every schema but the catalogs) read — none mentions either column. **Outside the app:** `git grep` at the ref for `paper/metrics` outside `server/` and `client/`, sub-paths excluded, returns four lines — a deleted-components note, a rename map, a diagnostic route manifest (`diagnostics/external-pack-v2/proofs/phase2f_route_manifest.json:764`) and a frozen export copy (`docs/current_state/screeners_export/backend/routes.ts:3716`); none calls the route. Not seen: a caller outside git (`dt-api` reads name an explicit route; no checked-in crew script names this one).
- **`stage-b-validator.ts:419-479`** computes its own local, fabricated mfe/mae (Langston `1541153375477825557`) and does not touch the columns — **out of scope here; it is not a reader of the record and nothing it computes enters it.**
- **Removal, in two deploys inside this batch (P7a, P7b):** first drop the four schema lines, the two reader blocks and the two response fields (P7a); once that code serves, a second deploy's migration drops the columns (P7b). **Why two:** `dt-deploy` runs the migration **before** the restart (`dt-deploy.sh:40-41`), so a same-deploy drop leaves the old process running against a table without the columns for the restart gap, and Drizzle's whole-row `select()` names every schema column (library behaviour, blind-spot line 7 — not verified here, so the plan does not depend on it); `paper_trades` has a live reader (`#573`). The P7b migration (both tables are empty — Step 3 re-counts before writing it, and the migration refuses if either is non-empty); rollback file re-adds them; `DELETED_COMPONENTS_LOG.md` entry; archive copy `.removed`.
- **Dashboard rule (Kyle 2026-10-19):** the field reaches no screen — the Dashboard widget fetches a different route (A12, delta block) — so removing it changes nothing any page shows; not a Dashboard batch.

---

## 8. OBJ-5 — row-99 class: **OUTCOME-NEUTRAL**

**Streams and cells:** none changed. Besides the one new `filled_at` column P11 writes on `vts_open_trades` (no reader) and the two dead columns P7 removes, the batch adds one table, one computation and one job that **read** `closed_trades`, `vts_open_trades`, `exit_decision_archive`, the four bar/snap tables and `module_constants`, and **write only** the new table. It removes two columns no code writes and one response field nothing renders.
**What would make it not neutral, and the check that detects it:**
- a change to any open or close path → **Step 4:** the diff touches none of the §2.1 sites (`git diff --stat` at the graded ref lists no file under `server/services/active-*`, `vts-runner.ts`, `storage.ts` close functions, and in `vts-trade-persistence.ts` nothing but P11's one added column in `markPendingMakerFilled` (that file also holds `markOpenTradeClosed`, which must be untouched), which Step 4 checks is written and never read by decision code;
- any decision code reading the new table → **Step 4:** `git grep` for the table name outside the job, its tests and the migration returns nothing;
- resource coupling — the job's reads delaying the engine's database work (A13) → **Step 7:** the `db-pool-wait` alert stream and the engine's monitor-cycle timing across the job's first runs, compared with the hour before (P5 sets the job's own budget so this is a check, not a hope).
- **other couplings an untouched diff still allows** (fresh-reader list): the job's CPU on the app's event loop → Step 7 reads the paper monitor cycle and VTS cycle timing; long reads against the partition sweep's locks → the job reads only children wholly inside the hot horizon and holds no lock beyond its SELECT; disk growth of the new table → `STORAGE_POLICY` row (P8), one row per trade; the column drop landing before the restart → P7 is split so the drop (P7b) ships only after the code that no longer names the columns (P7a) serves (§7);
**Old unusable fields:** `mfe`/`mae` (never written) are excluded by deletion.
**Observation window:** Step 7 reads the job's first complete runs and the first record to pass the 168 h horizon. **A `DEPLOY_WINDOWS.jsonl` `open` row is filed in `7cf2c39c0`** (§12, P10).

---

## 9. OBJ-6 — the backfill decision: **hot IN (free), warm OUT** — for Langston to rule

**The OBJ-6 table, re-stated at this step's read** (staging clock 12-23 02:24:56Z; query: per lane and class, closed rows, closed-at range, opened on/after 11-01, and for paper those with an exit price):

| lane · class | closed | closed-at range | opened ≥ 11-01 | of which the record can use |
|---|---|---|---|---|
| paper · crypto | 944 | 07-15 → 12-22 | 256 | **191** filled (65 `never_filled`) |
| paper · xStock | 1,856 | 07-16 → 12-23 | 1,066 | **906** filled (160 `never_filled`) |
| VTS · crypto | 208,513 | 05-11 → 12-23 | 12,759 | non-shadow with an archive row — about 22 % of closes on the one day split (17 of 76, A4); Step 3 counts it exactly |
| VTS · xStock | 95,620 | 05-13 → 12-23 | 35,908 | same, about 40 % (133 of 332, A4) |

**Positive control:** the paper "can use" counts equal the §4.1 populations found by a separate query (191 / 906), and the VTS archive's earliest rows (11-01 crypto, 11-02 xStock) match the hot window A4 states. The VTS shares come from one day and are an estimate, not a count.

**IN — everything whose bars are hot at deploy:** the job (P4) treats any closed trade without a record as work, so the hot backfill costs nothing extra and runs through the same code as the steady state. Paper: every closed trade whose window lies in the hot bar tier. VTS: every closed trade whose archive row is still hot (30 days, A4).

**OUT — the warm tier, for three reasons that each stand alone** *(completeness is NOT one of them: A7 measured every warm object proven)*:
1. **Not poolable (the ratchet):** everything opened before 2026-10-06 is the pre-enum population, which the ratchet forbids pooling with later data. *(Warm runs to 10-31, so 10-06 → 10-31 rests on reasons 2 and 3 alone.)*
2. **Not the calibration's epoch:** row 100 restarts the learning record; everything existing today predates it, so a Phase-25 fit uses it only as a labelled prior-epoch description (`ADJUSTMENT_FRAMEWORK` epoch rule 7).
3. **The VTS outcome is gone (A4):** past 30 days the VTS archive row is warm, so a VTS trade cannot be told never-filled from filled without a second warm reader.
**Cost of OUT, stated:** November's bars leave the hot tier around Dec 31 (A9); unless row 100 and this deploy land first, the free backfill covers only the weeks still hot at deploy. The calendar cost Langston's F5 named starts at deploy, not earlier. **Warm mechanism and cost, as the scope's note asks:** SQL on `data_archive_manifest` lists the slices covering a window; each slice is a gzipped JSON-lines file in the warm store that is downloaded and streamed (`b75-rehydrate.ts:1-28`); there is no SQL over its contents. **Read time is not measured** — measuring it means pulling a ~40 MB object onto the live host, which is only worth doing if warm is ruled IN; Step 3 then times one object first. **If Langston rules warm IN:** P3b builds a warm reader that downloads each slice once (about 2 GB compressed in total, 49 M rows), streams it, and computes every paper trade in that slice in one pass; it refuses any object not `source-count-matched`, and every warm-read row is stamped `bar_tier='warm'`; that adds an estimated one implementation step and is not in the plan below.

---

## 10. Edge-finding method (KD-184) — what applies

This batch **collects data and sets no trading number** (KD-216 exception (1): working out which data to collect; `pm/DECISIONS.md:240`). Method steps 3–5 (baseline, split, frozen gain) belong to rows 129/130, which consume the record. What this batch owes the method, and gives: the **population named and counted** (§4.1, and the OBJ-6 table in §9), the **data-collection parameters measured, not chosen** (horizon §4.1, grid §4.1), and the **biases carried as fields** (spread, coverage, tie-break) so the later study can control for them. **No STUDY_FRAMEWORK plan record is filed** — there is no prediction here to register; rows 129/130 file theirs.

---

## 11. The eight blind-spot lines

1. **Two value lists agreeing (type vs enum/literal list):** the record's `refusal_reason` and `lane` values — the migration's CHECK list and the TypeScript union are compared by hand in Step 3 and pinned by a test that reads both.
2. **Literal copies of a list:** the R grid exists once (a constant in the computation module, versioned on the row); no copy in SQL.
3. **Properties and fields:** the VTS ATR the record reads is `context.atrAtOpen` on the `vts_open_trades` row (408 of 408 on 12-15, A4); `state_snapshot.atrAtOpen` on the archive row is a second copy (`vts-runner.ts:3458`), and Step 3 compares the two on a sample before relying on either; paper's is `metadata.atr_at_open` (written by `...atrAtOpenStamp(...)` at `active-execution-engine.ts:8877`, provenance at `:8889`; measured §4.5). All are JSON keys a symbol search cannot see — found by reading the writers and measured in the database.
4. **Sibling producers of one label:** `exit_decision_archive` has two producers (`vts-runner` and `active-execution-engine`, 630 and 44 rows since 12-20); the job filters `source='vts-runner'` for the VTS lane and reads paper from `closed_trades`, never the archive.
5. **What a site means (before/after a filter; empty vs failed read):** a bar query returning zero rows is "no bars in the hot window", recorded as a refusal only after the window is confirmed wholly hot; a failed query is a retry, never a refusal.
6. **Error paths:** the job's per-trade failure writes nothing and is retried; three consecutive failures on one trade write `refusal_reason='compute_error'` (a job-level reason, so it is in the CHECK list and the union T13 compares, though not one of P2's pure-function refusals) with the message; a job-level failure raises the staleness alert (P5).
7. **A library's own behaviour:** Postgres `percentile_cont` (spread p90) — interpolated, used identically in the audit and the job; the job's test fixes it against a hand-computed set.
8. **Files outside the TypeScript programs (`scripts/`):** b63 is read as prior art only and is not called; the census did not trace `scripts/analysis/` (40 files) — this batch neither changes nor depends on them.

---

## 12. The implementation plan — each item points at its finding

| # | item | falls out of |
|---|---|---|
| **P1** | **Table `trade_excursion_record`** (migration + rollback, both tracked; `MANIFEST.txt`): unique `(lane, trade_id)`; population labels (§6); entry-time inputs (`entry_price`, `stop_price`, `stop_source`, `risk_per_unit`, `atr_at_open`, `atr_source`); **within-life** raw and sided excursions in price/R/ATR with times; **first-passage** fields (`stop_touch_at`, `mfe_before_stop_*` raw/sided, `first_reach_at` and `first_reach_at_sided` jsonb keyed by grid level with per-level ambiguity flag, `mfe_if_favourable_first` raw/sided, `censored_at_horizon`, `horizon_hours`, `r_grid_version`); **coverage** (bars/minutes in life, xStock session split, edge minutes, `stop_untouched_low_coverage`); **spread** (p50/p90 as fraction, p90 in price/R/ATR, snap count; the entry/exit book spread **UNAUDITED** — where it is recorded is not located; Step 3 locates it or drops the field); **snap-bid bound** (`snap_bid_min`, `snap_bid_crossed_stop_at`, `stop_touch_disagreement`, `snap_cadence`); **window** (`fill_at`, `fill_time_basis`); **provenance** (`basis='last_trade_bar_estimate'`, `bar_tier`, xStock generation min/max + revision digest, `calibration_epoch`, `enum_population`, `computed_at`, `code_version`, `provenance='at_close'|'backfill'`, `settle_delay_ms`, `xstock_bar_certification` (A17)); `status` (`pending_horizon` / `complete` / `refused`) and `refusal_reason` per block. No column default on any label (the B-CLOSE-WRITER-COSTS rule). | A1, A4, A5, A10, A14, conditions 1, 4, 6, §6 |
| **P2** | **One pure computation** `computeExcursion(trade, bars, snapStats)` used by both lanes: A6 window; adverse-first with the favourable extreme of a stop-touching bar kept aside (A11); window from the fill (A14); stop = `closed_trades.stop_loss` / the VTS row's `stop_loss` (A3, A15); refusals for `never_filled`, `not_a_vts_trade`, `outcome_record_absent`, `restored_record`, `side_not_long`, `shorter_than_one_bar`, `no_bars_in_window`, `window_not_hot`, `atr_at_open_absent` (ATR fields only), `bound_exceeds_signal` (sided only), `no_snaps_for_symbol`, `snaps_not_retained` (A16, spread fields only), `no_exit_price`. The `#707` certification is a row **label**, not a refusal (A17, ruling 6); the reader it comes from is **UNAUDITED** (Step 3 names it). No new hard-coded decision constant; the horizon and grid are versioned collection parameters. | A2, A3, A4, A5, A6, A11, A14, A15, A16, A17, condition 2 |
| **P3** | **Bar and snap readers, hot only:** one symbol, one window per call, grouped by symbol so a batch of trades on one symbol reads its bars once; xStock reads carry `winning_revision_id` and `projection_generation`; the snap stats are per symbol over [entry, exit] (Langston's fix 2) plus the min bid for condition 1. A window not wholly inside the hot horizon (same predicate as `hot-horizon.ts`, **UNAUDITED** — cited from the SIM, read at Step 3) refuses `window_not_hot`. | A7, A8, A9, condition 1 |
| **P4** | **The job** — runs after closes, never inside one: selects closed trades **whose window lies inside the hot horizon at deploy or later** with no record, or a `pending_horizon` record whose horizon or stop touch has now arrived; waits a **settle delay** after close (bars flush every 5 s; xStock revisions settle — **UNAUDITED: the revision lag is not measured here**; Step 3 measures it and sets the delay from it, stored on the row); computes the spread and snap-bid fields at the first pass, while the snaps are retained (A16); writes within-life fields at the first pass and the first-passage fields when complete; idempotent on `(lane, trade_id)`. VTS rows read their archive row (A4); paper rows read `closed_trades` only. | A1, A4, A8, A16, §9 |
| **P5** | **Where the job runs — ruling 2 of six for Langston.** Recommended: **inside the app, registered in the node-cron registry** (`cron-registry.ts`, the seventh production schedule — six today per `B-CRON-MISSED-CATCHUP`, recounted at Step 3; arm smoke test, fire-evidence verifier and missed-catch-up come free), running **one trade-batch at a time with a per-run row and time budget**, on a **dedicated single connection, not the shared pool**, with `statement_timeout` set, so its reads cannot queue the engine's (A13). Alternative: an out-of-process CLI on a systemd timer (precedent: the governance checker) — isolates the event loop too, but loses the registry's observability and is not installed by `dt-deploy` (`#1004`). Single runner: the registry's per-job lane gives one occurrence at a time. | A13, §9.10.c |
| **P6** | **Backfill:** none as a separate job — P4 picks up every hot trade (§9), marked `provenance='backfill'`. If Langston rules warm IN, P3b as in §9. | A4, A7, A9, §9 |
| **P7a** | **Remove the `mfe`/`mae` code** (§7): schema lines, reader, response fields; `DELETED_COMPONENTS_LOG`, `.removed` archive. First deploy. | A12, OBJ-4 |
| **P7b** | **Drop the columns** — migration (refuses if either table is non-empty) + rollback, in a second deploy after P7a serves (§7, §8). | A12, OBJ-4, §7 |
| **P8** | **Step 10 text:** System Manual — the record (what it is, its biases, the readers clause, the third §18.0.1 case as a resolution, condition 6); System Impact Map — the new table, the job, its reads and its one writer; `STORAGE_POLICY` — the new table's retention (proposed: long, it is small — one row per trade); `ADJUSTMENT_FRAMEWORK` — the readers clause where calibration reads it. MASTER_PLAN via PM. | A10, conditions 3, 6 |
| **P9** | **Tests** (§13), plus the Step-7 checks the scope requires: a fresh close on each lane shows the fields populated with a positive control; a re-run over the backfilled range reproduces the same values (crypto, and xStock where the stamped generation still matches — a mismatch is reported, not overwritten); 20 backfilled trades per class checked against the bars by hand. | A6, A8, A11, A14, OBJ-2, OBJ-6 |
| **P10** | **`DEPLOY_WINDOWS.jsonl` `open` row**, this commit: Step 7 reads the job's first runs and the first record past 168 h. | A13, OBJ-5 |
| **P11** | **A durable VTS fill time:** `markPendingMakerFilled` also sets a new `filled_at = NOW()` column on `vts_open_trades` (migration + rollback). Write-only: nothing that decides reads it. Older rows use the bar-derived estimate, labelled. **This is the one engine-adjacent touch in the batch** — Langston to rule whether it belongs here or the record carries only the estimate. | A14 |

**UNAUDITED:** P1's book-spread field, P2's `#707` reader, P3's hot-horizon predicate, P4's settle delay, the `highWaterMark` reader census (§2.3) and P8's `STORAGE_POLICY` / `ADJUSTMENT_FRAMEWORK` text (Step 10 reads each before writing). Older history outside the hot horizon gets **no row** (P4), so the population is §9's, not 300k refusals. P5's pool-isolation mechanism (how a dedicated connection is opened in this codebase) is named but not yet located — Step 3 finds the existing pattern before writing one; if none exists, that is reported, not improvised.

---

## 13. Tests (P9)

T1 target touched then reversed · T2 never moved · T3 gap through the stop (first bar opens below it) · **T4 stop and a favourable level in one bar: adverse first is primary, the favourable extreme is NOT credited to `mfe_before_stop`, it IS kept in `mfe_if_favourable_first`, and the ambiguity is flagged** (A11 — a mutant that credits the high before the stop check must fail) · T5 stop never touched → `censored_at_horizon` at 168 h · T6 no bars at all → refusal, never `0/0` (the b63 `no_data` case) · T7 shorter than one whole bar → refusal · T8 xStock bar re-projected after the read → generation mismatch detected on re-read · T9 sided favourable below zero → `bound_exceeds_signal`, never a negative number · T10 ATR absent → ATR fields refuse, R fields present · T11 snaps say crossed, bars say untouched → `stop_touch_disagreement` · T12 window not wholly hot → `window_not_hot`, not `no_bars` · T13 the refusal-reason union equals the migration's CHECK list. Mutations: drop the adverse side, swap raw for sided, **swap the basis** (write `basis` as anything but `last_trade_bar_estimate`, or the raw figure under a sided label), flip the tie-break silently, return zero on no data — each goes red. T14 a closed row with no exit price and a reason other than `never_filled` → `no_exit_price`. T15 an xStock trade before snap retention → spread fields `snaps_not_retained`, bar fields present.

---

## 14. Reviewer record (fresh-reader loop, `WORKFLOW_SHARED_CONTRACT.md` §1)

`REVIEWER r1: claim-only · census claims (one runtime VTS closer; one writer of the stop; long-only; no writer of mfe/mae; archive complete for VTS) — what else is consistent · 6 hits (VTS long-only is a convention, replay can derive SELL; in-memory VTS trailing + bootstrap insert; twins/shadows write no archive row; atrAtOpen optional; generic whole-object writers; a migration UPDATE on closed rows) · re-derived y (vts-runner.ts:3976, :6322, :4278, :4969, :4705; vts-service.ts:1148; vts-trade-persistence.ts:247-257, :476-520) → A2, A4, A15`
`REVIEWER r1: object (this file at r1 draft) · citations, arithmetic, coverage of the scope's conditions · 22 items · re-derived y — DB: the 65/160 ATR rows are exactly the never-filled set (filled 0/191, 0/906); stop provenance (active-execution-engine.ts:5042-5050, :6458, :6620, :8694); 149 vs 204; §4.5 total; bootstrap cites; missing sided reach, snap cadence, population label, OBJ-2 Step-7 control, OBJ-6 checks, back-references, outcome-neutral couplings, dead-column reach → A3, A5, A14, §4.1, §4.5, §5, §6, §7, §8, §12`
`REVIEWER r2: object (this file at 7cf2c39c0, fresh reader) · citations, arithmetic, scope coverage, plan traceability · 18 items · re-derived y — b63 :139/:136/:152; widget :102 → routes.ts:16240; dt-deploy.sh:40-41 migrate-before-restart; DB: 385 priceless closes all never_filled, 18 open; snap retention (xStock from 11-23); weekly spread sample → delta block, A6, A7, A11, A12, A16, §4.3, §5, §6, §7, §8, §9, §11.3, §12, §13`
`REVIEWER r3: object (this file at e587082bb, fresh reader) · citations, arithmetic, scope coverage, traceability · 21 items · re-derived y — AEE :8877; vts-runner :3975, :4703; SIM :415; scope :43 vs OBJ-2.5 (A17); DB: archive price keys; AEE :8868 highWaterMark → delta block, §2.1, §2.3, A2, A15, A17, §4.1, §4.3, §4.6, §5, §6, §8, §9, §11, §12`
**Round count: 1 claim-only + 3 object = the cap.** Every r3 item is folded in this revision except what is now a ruling for Langston (A17) and what is marked UNAUDITED for Step 3; this revision has no fresh read of its own, so the r3 corrections themselves are unreviewed (stated, per the cap rule).

---

## 15. Plain-language summary

**What the audit turned up.** The record can be built entirely after a trade closes, from data already stored, without touching how trades open or close. Three things it found change the plan. First, paper's "original stop" field is filled in at close from the trailing logic, so the record uses the stop written at open instead. Second, no filled paper trade carries its ATR at open on its record today; that is the gap row 103 fixes, so until row 103 ships the record measures paper in R only. Third, the VTS never stores when a resting maker order actually filled, so starting the window at placement would credit the trade with moves from before it existed; the plan adds that fill time going forward and estimates it from the bars for older trades. The measurements set a 168-hour horizon (about 8–10 % of paper trades never touch their stop inside it, and the record says so on each row) and show the price tape is thin off-session for xStocks, which the record also states on each row rather than hiding.

**The plan.** One new table, one shared calculation for both the VTS and paper mode, and one scheduled job that runs after closes on its own database connection so it cannot slow the engine. It fills in everything still in the hot bar store for free, and leaves the older warm archive out for three stated reasons, which Langston rules on. It removes the two empty MFE/MAE columns nobody writes, in two deploys so the running app never queries a column that has just gone. xStock price snapshots are kept only about 30 days, so older xStock trades get the price path but not the spread bound, and say so. Six calls are put to Langston: the horizon, where the job runs, warm in or out, the new VTS fill-time stamp, paper measured in R only until row 103, and whether uncertified xStock bars are labelled (recommended) or refused.
