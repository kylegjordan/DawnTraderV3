# B-OUTCOME-CORPUS-CAPTURE — STEP 1 SCOPE

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **103** · `MASTER_PLAN` §2 CC-B item 6 (KD-215 early-start list; PM wait-fill, `pm/CHANGE_LOG.md:1096`) · spec `PHASE_19_PLAN` row **2.4g** (`:577`) · Owner: CC-B (NEW Claude) · Reviewer: Langston
Carries: `#596` (`RUNNING_ISSUES.md:133`, *"which VTS outcome sink is authoritative after 2026-05-11, and is the JSONL corpus representative?"* — outcome capture; OWNER CC-B, agreed 2026-10-07 — `RUNNING_ISSUES.md:133`, W41 triage `:139`; objective 7 settles its parts (a) and (b)) · annotates `#599` (the "only record" claim) · neighbours: 2.4g-3 B-EXCURSION-RECORD, 2.4g-4 B-TRADE-RECORD-JOINABILITY, 2.4h B-EXIT-POLICY-EVALUATOR (needs this row), row 122 (`#590`)
Decisions: KD-207 r4 — qualified before the first use of its own fields, after row 100; Step 2 declares each item **outcome-neutral** or **epoch-resetting**, streams and cells named (rule in row 99).
Status: Step 1 drafted 2026-12-13; every ref read at `origin/migration/aws-supabase` (head `d0119a972` or later); database reads through `dt-sql` on 2026-12-13.

---

## 0. What this batch is for

Phase 25 calibration and the exit-policy evaluator (2.4h) both need a durable record of **what each trade actually earned**, joined to **the inputs it was opened with**, where every input says whether it was **measured, defaulted, or missing**. Row 2.4g was written on the belief that the only such record is the unbacked JSON file sink `logs/virtual_trades/<date>.json`. That belief is now narrower than written (§1): for every **filled** VTS close there is already a database record of the outcome, tiered to warm and cold storage with verified exports. What is genuinely missing is smaller and more specific: the maker-twin and never-filled records live only in the file sink; the file sink itself is unbacked; and the kernel inputs (DI, VolNoise, ATR) still carry stand-in values that cannot be told apart from measurements, and on the paper side they do not reach the closed record at all.

**Finished outcome:** (1) every closed-trade outcome, filled or not, twin or not, exists in a backed, tiered store; (2) every kernel input on the durable record carries a measured / defaulted / missing flag, stamped at the write and preserved through the read; (3) a written answer, with counts, to whether a target-distance outcome corpus ordered against the stop can be built from what we hold; (4) the governance claims that overstated the gap are corrected on their existing entries.

Plan row 103 (`SPRINT_TO_LIVE_PLAN.md:454`, verbatim):
> "what each VTS trade earned, recorded durably, with a measured/defaulted flag on its inputs. NOT a deletion clock: the 90-day delete was fixed 2026-07-30/08-06 (365 days, archive before delete); nothing is due for deletion before 2027-05 · KD-207 r4 (2026-12-06): qualified before the first use of its own fields, after row 100; its Step 2 declares **outcome-neutral** or **epoch-resetting** with streams and cells named (rule in row 99)"

---

## 1. What the record actually holds today (measured, with populations)

### 1.1 The claim being narrowed
`RUNNING_ISSUES.md` `#599` (the 2026-07-28 entry, its "DB COPY HAS NO OUTCOME FIELDS" paragraph) and `PHASE_19_PLAN.md:577` both say the only record of what a trade earned is `logs/virtual_trades/*.json`. That was measured against `vts_open_trades` alone (no outcome columns, zero outcome keys in `context` across 39,080 closed rows) and is still true **of that table**. It did not consider `exit_decision_archive`.

### 1.2 The exit archive holds the outcome of every filled VTS close
- **Writer:** `archiveVtsExit` in `server/services/vts-runner.ts:3361`, called from the priced close (`:4598`) and the unpriced max-hold close (`:3660`, nulls for price and P/L). Gate: `module_constants` `data_archive | b70_exit_decision_capture_enabled = true` (read 2026-12-13).
- **Columns** (catalog read 2026-12-13): `trade_id, symbol, asset_class, mode, source, strategy, exit_reason, entry_price, exit_price, pnl_pct, r_multiple, duration_min, regime_at_entry/exit, dbs_at_entry/exit, atr_at_exit, state_snapshot`. `pnl_pct` is **net** of costs (`vts-runner.ts:4370`).
- **Twins are excluded by design**, not by accident: `vts-runner.ts:4376-4382` — *"a closing TWIN takes the SHORT cascade — its outcome is recorded to the closed JSON store … and NOTHING ELSE: … no exit-decision archive, no outcome feedback — a twin must never leak into win-rate, expectancy, or any learning surface"* (P19-B7.2c). The unpriced twin arm (`:3647-3656`) likewise skips the archive.
- **Id-level coverage** (population: closed, non-shadow `vts_open_trades` rows over the 7 full UTC days before 2026-12-13, compared with `exit_decision_archive` rows `source='vts-runner'` by `trade_id`): **624 closed rows have no archive row; all 624 are in the file sink — 187 never-filled, 437 maker twins, 0 filled.** Not in the file sink: 0. ⇒ every filled non-twin close in that window has an archive row.
  *Positive control:* the same join returns archive rows for the filled closes (xStock 5,166 and crypto 1,025 `vts-runner` rows over 30 days), so a zero "filled with no archive row" is not an empty join.
- **Cross-check from the file side** (population: every record in `logs/virtual_trades/2026-12-10.json` … `2026-12-12.json` on staging, read 2026-12-13): 570 filled non-twin, 188 twin, 54 never-filled, 0 without a trade id. **570 of 570 filled non-twin records have an archive row**, joined on the record's `signal.id`. ⚠️ **The join key is `signal.id`, not the record's top-level `id`:** the top-level id is rebuilt from symbol + exit time (`vts-service.ts:950`), while `signal.id` carries the open trade's id (`:912-917`, the same value the archive stores as `trade_id`). A join on the top-level id matches nothing — which is a trap for any new reader of the file, and is recorded here so OBJ-6 and the 2.4g-4 joinability row do not fall into it.
- **The archive is not a guaranteed write.** `archiveVtsExit` is awaited at both call sites with its error caught and swallowed (`vts-runner.ts:3377-3378`), then buffered; the drop risk is the shared batch writer, which drops the oldest queued row when its queue is full (`archive-batch-writer.ts:199-203`) and drops the unwritten rows when a flush fails (`:276-284`). Both call the loss notifier, but **no loss listener is registered for `exit_decision_archive`** — the only registrations are the signal-eval and evidence tables (`refusal-capture.ts:248-255`) — so an exit-archive loss is visible only as the writer's in-memory per-table counters (`overflowDrops`, `flushFailedRows`, `archive-batch-writer.ts:66-69`, read out at `:319-333`; one consumer, the Drift Dashboard aggregator, `drift-dashboard-aggregator.ts:840`) and a log line. Those counters reset on restart and have no alert. ⇒ "every filled close has an archive row" is a **measured** statement over the windows above, not a guarantee; OBJ-4 adds the loss count.
- **One path runs the other way:** the unpriced max-hold close writes an archive row with null price and P/L and **no** trade-file record (`vts-runner.ts:3633-3660`; 12 such rows since 2026-11-01).
- **Tiering** (`data_archive_manifest`, `source_table='exit_decision_archive'`, read 2026-12-13):

  | tier | state | objects | months | rows | verified | hot partition dropped |
  |---|---|---|---|---|---|---|
  | cold | active | 1 | 2026-05 | 4,145 | 1 | — |
  | warm | active | 5 | 2026-06 → 2026-10 | 22,028 | 5 | 5 |
  | warm | migrated | 1 | 2026-05 | 4,145 | 1 | 1 |

  Hot holds 2026-11-01 onward (min `captured_at` 2026-11-01 00:05:32Z), consistent with `exit_decision_archive.hot_retention_days = 30` on monthly partitions. **Unverified:** whether the daily partitions the table moved to from 2026-12-01 (System Manual `:12398`, *"Daily partitioning for six more tables (B-DB-SIZE-RELIEF OBJ-4, Kyle KD-60, deployed `957b13fde` 2026-11-11 …)"*, which names `exit_decision_archive`; the 30-day hot row is `:12535`) are picked up by the same export — objective 5.
- **What the snapshot carries** (keys present across the last day's rows): `target`, `stopLoss`, `originalStopPrice`, `atrAtOpen`, `netPnl`, `grossPnl`, fees, slippage, booking arm, ladder and latch history, and more (`schema_version` stamped). **It carries no DI and no VolNoise, and no measured/defaulted flag on anything.** Over 7 days: VTS rows carry `target`/`stopLoss`/`originalStopPrice` on 100% (xStock 1,196/1,196; crypto 295/295); the paper engine's rows (`source='active-execution-engine'`, xStock 110, crypto 27) carry none of the three — the paper snapshot is the short key set (`atrAtOpen`, costs, P/L).

### 1.3 Where the file sink is still the only record
`vts-service.ts:427-441` `logTrade` writes `logs/virtual_trades/<date>.json` (records hold `id, exitReason, netProfit, countsInAggregates, neverFilled, mtTwin`, among others). `STORAGE_POLICY` F.2: 33M across 119 files, no pruner, no tier, **no backup**. It is the only record of maker-twin outcomes (the maker-versus-taker comparison store) and never-filled records, and it has four readers that depend on it: the drift-dashboard aggregator (SIM:1949), the b70-b62 relabel runner (System Manual :12403), the `#174` teardown remainder, and `server/services/factor-replay-core.ts` (another session's `#1265` work, which reads `netProfit` from the file first and falls back to the archive's `pnl_pct/100`). **This batch does not change the file format** — those readers stay untouched.

### 1.4 The kernel-input stand-ins (sentinel census at the ref)
| site | what it does | layer |
|---|---|---|
| `active-execution-engine.ts:8857` | `di_at_open: diAtQueue ?? metadata.DI ?? 50` | paper write |
| `active-execution-engine.ts:8858` | `vol_noise_at_open: metadata.VolNoise ?? 0.3` | paper write |
| `active-execution-engine.ts:4995-4997` | `atr_at_open ? … : 0`, `di_at_open ? … : 50`, `vol_noise_at_open ? … : 0.3` — **truthiness**, so a measured 0 is also replaced | paper read |
| `tec-evaluator.ts:438-439` | `DI: input.DI ?? 50`, `VolNoise: input.volNoise ?? 0.3` (ATR passes through with no sentinel) | TEC |
| `vts-runner.ts:1164` | `diAtOpen: input.diAtQueue ?? 50` | VTS write |
| `vts-runner.ts:4086-4087`, `:4896-4897` | `DI: trade.diAtOpen ?? 50, volNoise: trade.volNoiseAtOpen ?? 0.3` | VTS read |

ATR on the paper write is already honest: `atrAtOpenStamp` writes the key only for a positive finite ATR (`a85026321`, B-XSTOCK-ATR-RECORD, KD-165, comment at `:8847-8850`). **DI on the VTS lane has the provenance SHAPE, but it has never recorded a measured DI** (Langston re-derived on staging, `1581768200935440455`; closed `vts_open_trades` 2026-09-01→12-13, 233,240 rows): `realDiAtOpen` is numeric on **0** rows in every month on both classes (JSON null on the 29,107 rows carrying the key, absent elsewhere), and `kernelDiInputAtOpen` is written on xStock (1,753 of 3,748 in the 7-day window) but on **0** crypto rows in all four months — so on crypto the pair is half-written. Positive control: the same predicate returns 5,947 numeric `atrAtOpen`. The shape is `realDiAtOpen` (the measured value or `null`) beside `kernelDiInputAtOpen` (what the kernel used) — `vts-runner.ts:889-899`, `:2664-2669`, `:5183-5184`, `:5256-5257` (`84d188804`, P19-B8.5a OBJ-2); the xStock lane writes `realDiAtOpen: null` ("FX5 pool is crypto-only", `xstock_spot/eval-cycle.ts:1229-1233`). **This batch builds on that pair's shape; it does not add a second DI-provenance scheme — but why the measured half is null on crypto (where FX5 is said to supply it) and why the kernel half is absent there is a Step-2 read (§6 item 5).** VolNoise has no provenance anywhere, and is never measured on either lane: `volNoiseAtOpen` is `0.3` on 5,947 of 5,947 VTS closed rows in the 7-day window and on no row ≠ 0.3 across all 233,240 (Langston, same read).

### 1.5 The paper closed record does not carry the inputs at all
The paper engine creates the `closed_trades` record at open (`createClosedTrade`, `active-execution-engine.ts:8656`) and stamps `atr_at_open`/`di_at_open`/`vol_noise_at_open` on the **position's** metadata (`:8840-8858`). The only path that copies those keys onto the closed record is the never-filled maker cancel (`server/storage.ts:3599-3600`). ⇒ for a **filled** paper close the inputs live on the open position and are not on the durable closed record. Measured (population: `closed_trades` closed in the 30 days to 2026-12-13, split by `close_reason = 'never_filled'`; and every row of `active_open_positions` at read time):

| population | rows | carry `di_at_open` | DI = 50 | VolNoise = 0.3 | ATR > 0 |
|---|---|---|---|---|---|
| crypto, filled closes | 138 | 0 | — | — | 138 carry `atr`* |
| xStock, filled closes | 545 | 0 | — | — | 95 carry `atr`* |
| crypto, never-filled | 46 | 46 | 1 | 46 | 46 |
| xStock, never-filled | 77 | 77 | 77 | 77 | 16 |
| crypto, open now | 8 | 8 | 0 | 8 | 8 |
| xStock, open now | 11 | 11 | 11 | 11 | 10 |

\* the filled close spreads the signal's metadata onto its record (`createClosedTrade`, `active-execution-engine.ts:8731-8732`), so the signal's raw `atr` key arrives there; the stamped `atr_at_open`, `di_at_open` and `vol_noise_at_open` do not (0 on all 683). Whether the raw `atr` equals what the TEC reads as `atrAtOpen` is a Step-2 read (§6 item 4). Other copies found: the never-filled close also spreads position metadata (`active-execution-engine.ts:3181-3200`) and a restored record spreads it too (`trade-record-restore.ts:178-180`); the only `closed_trades` inserts are `storage.ts:3396`, `:3400`, `:4216`.
*Positive control:* the never-filled rows prove the query reads the key when it is there, so the filled rows' zero is an absence, not a blind instrument.
Two things this shows: **(a)** DI and VolNoise reach the closed record only on the never-filled path, so 683 of 806 paper closes in the window (85%) have no input record at all; **(b)** **VolNoise is the 0.3 stand-in on every paper row that carries it, in both classes** (142 of 142 above), and xStock DI is the 50 stand-in on all 88 — today these stand-ins are indistinguishable from measurements anywhere they are stored. Crypto DI is measured (1 of 54 at 50).

---

## 2. Provenance (TIER 1 for everything whose behaviour changes)

Corpora searched: `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, `PHASE_19_PLAN.md`, `SPRINT_TO_LIVE_PLAN.md`, the System Impact Map, the System Manual, `bridge/canonical/`, and `git log -S` (not path-limited). No ledger hit for "B-OUTCOME-CORPUS" or for a backup of `virtual_trades`.

| component | introducing commit (verbatim) | original intent | disposition |
|---|---|---|---|
| `logTrade` file sink | `c6858658d` 2025-12-26 *"Add virtual trade simulator for realistic profit calibration"* | Pre-governance. `bridge/canonical/Phase_11_Implementation_History.md:706` shows it as the VTS's **JSON FILE STORAGE**, `logs/virtual_trades/YYYY-MM-DD.json`; `DawnTrader_Current_State_Reference.md` §7: *"Writes to telemetry only."* It was the VTS's only store before DB persistence (`2026-05-10-b79-0g-vts-open-trades.sql`) and the exit archive (B70, May 2026). | **(2) relevant, needs updating** — keep it (four live readers, sole record of twins and never-filled), back and tier it (objective 2). |
| `exit_decision_archive` + `archiveVtsExit` | `6b63b6bdf` 2026-05-05 *"B70 Step 3.4-3.6 — wire pair-scan + exit-decision + signal-eval hooks"*; current function form `b24b755cd` 2026-10-02 *"B-VTS-NO-DECISION-VALVE Step 3: a VTS max-hold exit with no sell side closes with no price …"* | B70's durable, partitioned record of each exit decision for learning. | **(1) still correct** — extend its snapshot (objective 4). |
| paper `di_at_open` default `?? 50` | `0fcd19b14` 2026-04-23 *"B65.2: Functional trailing exits — engaged in VTS + paper, Phase-11 TEC deleted"*; its decision note: *"Default to 50 if unavailable. The engine's default is already 50, so a missing value is a no-op on the math."* | Keep the trailing-exit math defined when DI is absent. | **(2) needs updating** — the math may keep the value; the record must say it was a default (objective 3). |
| TEC `DI ?? 50`, `VolNoise ?? 0.3` | `dd1f53726` 2026-04-23 *"B65.2: TEC exit-evaluator — centralize VTS + paper exit decisions"* — *"falling back to hardcoded defaults that match the seed migration so behavior is bit-identical to pre-B65.2"* | Behaviour preservation during centralisation. | **(2) needs updating** — same reason. |
| VTS `realDiAtOpen` / `kernelDiInputAtOpen` | `84d188804` 2026-07-13 *"P19-B8.5a Step-3: switch-on prep — … OBJ-2 honest VTS calibration snapshot both lanes …"* | Exactly this batch's goal, for DI on the VTS lane. | **(2) relevant but needs updating** — the shape is the template the other fields follow, but the measured half has recorded 0 measured values in 233,240 closes and the kernel half is unwritten on crypto (in code, unexercised in the data, #661 leg 3); the cause is a Step-2 read. |
| paper reader truthiness `:4995-4997` | B65.2 (as above) | Resolve absent keys for the exit check. | **(2) needs updating** — truthiness also replaces a measured 0 (objective 3; KD-207 verdict in Step 2). |

---

## 3. Objectives and verification

**OBJ-1 — Correct the overstated claim where it is still live.** The live stale copy is `PHASE_19_PLAN:577` (the 2.4g header); annotate it and `#596` with §1.2's id-level table and manifest rows. `#599` is NOT re-annotated: it is ✅ resolved (`RUNNING_ISSUES.md:100`), `:101` already carries a banner saying the text below it is pre-fix and was copied forward into 2.4g, and `:114` already refutes the "only record" claim naming `exit_decision_archive`. The push-to-live row 103 (`SPRINT_TO_LIVE_PLAN.md:454`) does not carry the claim, so it needs no correction; correct the System Manual's `*.jsonl` description of the file sink (it writes `<date>.json`). No new issue is opened (§9.5(b-ii)).
*Verify:* the annotations cite the query and its population; Step 7 re-runs the id-level join over a fresh 7-day window and gets filled-with-no-archive = 0.

**OBJ-2 — Back and tier the file sink.** Closed day files of `logs/virtual_trades/` are exported to the warm tier through the existing archive pipeline, each with a `data_archive_manifest` row (row count, checksum, verified), before anything is ever pruned. **Recommendation for Step 2:** tier the files as they are rather than copying twins and never-filled records into a database table — twins are deliberately kept off every learning surface (`vts-runner.ts:4376-4382`), and four readers depend on the file format. Step 2 settles the store and whether the current day's open file is excluded.
*Verify:* after the first scheduled run, manifest rows exist for every closed day file, each `verified`, and a restore of one object reproduces the file byte-for-byte (checksum).

**OBJ-3 — Stamp measured / defaulted / missing on every kernel input, at the write and preserved by the read.** DI, VolNoise and ATR, on both lanes, following the VTS `realDiAtOpen` + `kernelDiInputAtOpen` shape: the measured value (or null) beside the value the kernel used, so a reader can tell a measured 50 from a default 50. The paper reader keeps its stand-ins for the math but must not lose the flag. Whether the truthiness-to-nullish change (a measured 0 DI or VolNoise stops being replaced) moves any decision is a Step-2 measurement and drives the KD-207 verdict. **Stated outcome:** no VolNoise producer is known on either lane (§1.4), so the VolNoise flag will read `defaulted` on 100% of rows on both lanes until one exists. That is the correct result. The verification is that the flag says `defaulted`, not that the measured half is filled.
*Verify:* new opens on both lanes and both classes carry the pair for all three inputs; for xStock, DI reads defaulted (the FX5 pool is crypto-only) and is **flagged**, not silent; a unit test per site shows absent → defaulted, present → measured, measured 0 → measured.

**OBJ-4 — Carry the inputs and their flags to the durable closed record, and count what the archive loses.** The exit archive snapshot gains DI, VolNoise and the three flags on both lanes (`schema_version` bumped); the paper filled close carries the same onto its closed record (§1.5). The exit archive's existing loss counters (overflow and flush-failure, today in memory only) become a count that survives a restart and can be read without opening the Drift Dashboard, so "every filled close has a row" becomes checkable rather than measured once (§1.2). Step 2 decides whether that is a registration on the existing outcome-listener seam or something else.
*Verify:* Step 7 reads archive rows written after the deploy — 100% carry the new keys on each lane and class; paper filled closes carry them on `closed_trades`; the loss count reads 0 with a positive control (a test that forces an overflow and sees the count move).

**OBJ-5 — Confirm the daily archive partitions are exported.** Read the warm-export code for daily partitions (the table moved to daily partitioning on 2026-12-01). If it handles them, record the citation; if not, fix it in this batch.
*Verify:* the code citation, then manifest rows for the first eligible daily partitions once they pass the 30-day hot window (an Observation item if that falls after Step 7).

**OBJ-6 — Answer deliverable (c) in writing: can a target-distance outcome corpus ordered against the stop be built from what we hold?** A read, no code: per class, the count of archive rows with entry, target, original stop, exit reason and net P/L; which exit reasons give an ordering (stop hit first versus target hit first) and which are censored (time-stop, unpriced); the ATR-basis caveat for xStock rows before KD-165 (`a85026321`, 2026-12-04).
*Verify:* the answer cites its query and counts; Langston checks it at Step 8.

---

**OBJ-7 — Settle `#596` parts (a) and (b) on the issue itself.** `#596` (`RUNNING_ISSUES.md:135`) asks *(a)* which sink is authoritative after 2026-05-11 and *(b)* whether the file writer still covers every lane and exit path. §1.2 answers (a) (the exit archive, for every filled VTS close) and gives (b)'s coverage map (twins and never-filled: file only; unpriced max-hold: archive only). Record both on `#596` with their populations, and name what remains open: whether the twin and never-filled subset is representative. **Verify:** `#596` carries the (a) and (b) answers with their reads and the remaining question by name.

## 4. Out of scope (stated so nobody reads it as covered)
- **The writer of `vts_open_trades.context` at close belongs to CC-A's `B-VTS-REPLAY-GAPS`** (`RUNNING_ISSUES.md:11963`; its OBJ-2 adds profit and exit reason to `markOpenTradeClosed`, `vts-trade-persistence.ts:258`; `SPRINT_TO_LIVE_PLAN.md:51`, Step 2 in flight). This batch does not write that field at close. §1.1's "zero outcome keys in context across 39,080 closed rows" may stop being true once that batch deploys; §6 item 2 is settled with CC-A in the channel before Step 2 closes.
- Changing the file sink's format or any of its four readers (including `factor-replay-core.ts`, `#1265`).
- The Drift Dashboard and anything that only changes what it shows (off-limits).
- The excursion record (2.4g-3) and trade-record joinability (2.4g-4) — neighbours; this batch only adds what they will read.
- Any calibration that uses the new fields — KD-207 r4: qualified before first use, after row 100.
- The `[ATR_FLOOR]` instrument — it has zero emission opportunity while trailing is off on all four classes (`#661` leg 3); not planned around.

## 5. KD-207 r4 — the Step-2 verdict this scope expects
Objectives 1, 2, 5, 6 change no trading behaviour → expected **outcome-neutral**. Objective 4 adds record fields only → expected **outcome-neutral**. Objective 3 is outcome-neutral **if** the stand-in values the kernel uses are unchanged; the truthiness-to-nullish change is the one place a decision could move, so Step 2 measures how often a measured 0 DI or VolNoise reaches the paper reader and names the streams and cells if the verdict is epoch-resetting.

## 6. Open, carried to Step 2
1. The store for objective 2.
2. Whether the VTS lane's open record (`vts_open_trades.context`) is the right home for the VolNoise pair or the archive snapshot alone suffices — settled with CC-A, whose `B-VTS-REPLAY-GAPS` writes that field at close (§4).
3. Whether a VolNoise producer exists anywhere — it is never measured on either lane (`metadata.VolNoise` absent on every paper signal in §1.5; `volNoiseAtOpen` 0.3 on every VTS close in §1.4) — a producer that is not wired, or none ever built. A provenance question for Step 2; this batch flags the value, it does not start measuring it.
4. Whether the raw signal `atr` on a filled paper close is the same quantity as the TEC's `atrAtOpen` (the stamped field), and so whether ATR needs carrying at all on that lane.
5. Why `realDiAtOpen` is null on crypto, where FX5 is said to supply a measured DI, and why `kernelDiInputAtOpen` is absent on crypto entirely (§1.4).
6. **Step-2 filings this class and window require:** a `DEPLOY_WINDOWS.jsonl` `open` row in the Step-2 commit (OBJ-5 cannot verify before about 2026-12-31: daily partitions began 12-01 with a 30-day hot window), and a declared-`open` `GOVERNANCE_EXCEPTIONS` row at Step 10, because the batch enters Observation and its record will be a progress report until the close rename.

## 7. Review record
- `REVIEWER r1: claim-only · "every filled VTS close writes a durable exit-archive row with net P/L; only twins and never-filled lack one; the archive is tiered with verified exports" — what other states are consistent? · three hits: (1) file-to-archive join matched 0 of ~9,785; (2) silent drop paths in the batch writer; (3) Nov-2026 and the daily partitions have no manifest rows · re-derived y: (1) wrong join field — the reader used the record's top-level id; on signal.id 570 of 570 match (§1.2); (2) confirmed, no loss listener on the exit archive — folded into §1.2 and OBJ-4; (3) confirmed as hot-only, folded into OBJ-5. Also adopted its note that the unpriced close writes an archive row with no file record.`
- `REVIEWER r2: object at the ref (scope file + code + staging read) · what other states are consistent with each cited object? · claims 1-3 match; corrections: (a) filled paper closes DO carry the signal's raw `atr` (138/138 crypto, 95/545 xStock) — §1.5 table + footnote, §6 item 4; (b) the archive loss counters exist and have one reader — §1.2 reworded; (c) a citation off by one line — fixed; second never-filled and restore copy paths named · re-derived y: (a) from the createClosedTrade spread at :8731-8732 plus its staging count; (b) at archive-batch-writer.ts:66-69, :319-333.`
- `LANGSTON Step 1: CLEARED to Step 2 with six items (`1581768200935440455`) · folded: (1) §1.4 + provenance re-disposition of `realDiAtOpen` to (2), §6 item 5; (2) VolNoise lane-independent, OBJ-3 stated outcome, §6 item 3; (3) OBJ-1 retargeted to `PHASE_19_PLAN:577` + `#596`, #599 left alone (the push-to-live row 103 was read and carries no claim); (4) OBJ-7 added, header ownership corrected; (5) CC-A writer named in §4 and §6 item 2; (6) §6 item 6 Step-2 filings, archive-write wording, System Manual `:12398` citation.`
