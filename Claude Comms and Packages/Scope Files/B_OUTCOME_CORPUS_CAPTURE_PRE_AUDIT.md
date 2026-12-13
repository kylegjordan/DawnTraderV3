# B-OUTCOME-CORPUS-CAPTURE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **103** · `MASTER_PLAN` §2 CC-B item 6 (KD-215) · spec `PHASE_19_PLAN` row **2.4g** (`:577`) · Owner: CC-B (NEW Claude) · Reviewer: Langston
Scope: `B_OUTCOME_CORPUS_CAPTURE_SCOPE.md` (Step 1 CLEARED, Langston `1581768200935440455`; six items folded `6834c04ad`)
Status: Step 2 drafted 2026-12-13. Every `path:line` is at `origin/migration/aws-supabase` (head `659645c06`). Database reads through `dt-sql` on 2026-12-13; disk reads on staging the same day.

---

## 0. PREVIOUSLY STATED vs NOW (numbers and claims that moved between the scope and this audit)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope §4/§6.2: the VolNoise pair might belong in `vts_open_trades.context`, to be settled with CC-A | **No collision.** CC-A's `B-VTS-REPLAY-GAPS` writes nothing new to `context`; the only `context` key the replay reads is `shadow` | OLD Claude, msg `1581769239663083705`; `vts-trade-persistence.ts:99`; `factor-replay-core.ts:142-144` (finding A6) |
| 2 | Scope §6.3: "whether a VolNoise producer exists anywhere" — open | **A producer exists and is deliberately not threaded:** `signal-orchestrator.ts:2833` `calculateVolNoise(closePrices)` feeds the MCE extreme-noise veto (`:2858-2859`) and smoothing (`:2839`) and is never attached to the signal | `active-execution-engine.ts:8852-8856`: *"VolNoise is not a kernel EV input and was deliberately not threaded by reorg-B3"* (reorg-B3.1, #378) (finding A7) |
| 3 | Scope §6.4: whether raw signal `atr` equals the stamped `atr_at_open` — open | **Same quantity.** `atr-record.ts:51-54` `atrAtOpenStamp(atr)` returns `{atr_at_open: v}` only for a positive finite value; `active-execution-engine.ts:8851` stamps it from `signal.metadata.atr` | finding A8 |
| 4 | Scope §1.4 + System Manual `:1128-1136`: crypto's kernel DI is "the scanner's DI carried on `ScanBatchPair.di`"; capture records `kernelDiInputAtOpen: 50` when absent | **The carry is dropped on 100% of crypto VTS opens** (0 of 3,035 crypto `vts_open_trades` rows opened in the 14 days to 2026-12-13 ~21:20Z carry the key — 610 plain, 2,425 shadow; positive control: the key is present on 3,192 of 3,207 plain xStock rows and 1,054 of 1,060 xStock twins in the same window. The 5,994 xStock shadow rows also lack it — noted, not part of this claim). `kernelDiInputAtOpen` is **absent**, not 50 | `fx5-scanner.ts:1893` sets `di`; `vts-runner.ts:3305-3314` re-maps the pair **without** `di`; `:6050` reads `(pair as any).di` → undefined; `vts-trade-persistence.ts:210` `JSON.stringify` drops the undefined key (finding A9, §8 — **out of scope, decision to Kyle**) |
| 5 | Scope §1.3/§3 OBJ-2/§4: the file sink has **four** readers | **Eight** reader sites (§3, hop H3) | repo-wide census, tests excluded |
| 6 | Scope §1.3 (from `STORAGE_POLICY` F.2): file sink = **33M across 119 files** | **114,208 KB across 256 files**, 2026-03-31 → 2026-12-13 | `du`/`ls` on staging `logs/virtual_trades/`, 2026-12-13 |
| 7 | Disk-file tiering hot window (implicit): the global **35 days** | **A per-spec 92-day window** for this folder (plan P2); 35 would put 220 of 256 dated files (83,627 KB of 114,208 KB) in the first run; at 92 days it is 163 files (42,550 KB) and break a live reader (A5) | `b-disk-file-tiering.ts:64-86`, `:248-268`; window arithmetic on staging |
| 8 | Earlier working note: "no client calls `/ml/closed`" | **The client calls it, at 7 days** — inside any window proposed here | `server/utils/export-csv.ts` route census (A5 row 4) |
| 9 | Scope §5: OBJ-3's truthiness-to-nullish change "is the one place a decision could move" — unmeasured | **Measured: zero rows where it moves.** 0 of 19 open positions hold `di_at_open = 0`; 227 of 227 closed records carrying the keys hold DI ≥ 0.577 and VolNoise = 0.3 exactly | `dt-sql`, finding A10 |
| 10 | Scope §3 OBJ-4: "Step 2 decides whether [the loss count] is a registration on the existing outcome-listener seam" | **It is.** `archive-batch-writer.ts:76-125` already exposes `registerArchiveOutcomeListener(table, {written, lost})`; one production registrant exists (`refusal-capture.ts:250`) with a per-minute durable ledger to copy | finding A11 |
| 11 | Scope §3 OBJ-5: "if [warm export] handles daily partitions, record the citation; if not, fix it" | **It handles them. No code.** Citation plus an Observation item | `b75-retention-sweep.ts:225`, `daily-partition-cutover.ts:68`, `sweep-slicing.ts:97`; daily warm manifest rows exist for eleven other tables (finding A12) |

---

## 1. Sources read (the six, named)

| # | source | read |
|---|---|---|
| 1 | **Code at the ref** | `vts-service.ts` (logTrade `:427-441`, loadHistoricalTrades `:501-523`, callers `:731`, `:800`, `:1064`); `vts-runner.ts` (`:889-899`, `:1155-1166`, `:2157-2159`, `:2655-2675`, `:3283-3344`, `:3412-3500`, `:4376-4382`, `:5183-5184`, `:5256-5257`, `:6044-6050`); `xstock_spot/eval-cycle.ts:1229-1233`; `vts-trade-persistence.ts:99`, `:210`, `:258`; `active-execution-engine.ts` (`:4995-4997`, `:6357-6385`, `:6590-6615`, `:8656`, `:8840-8858`); `storage.ts` (`:3375-3402`, `:3599`, `:3688-3697`); `atr-record.ts:51-54`; `signal-orchestrator.ts:2833-2859`; `tec-evaluator.ts:438-439`; `data-archive/exit-decision-archiver.ts:91`, `:124`; `archive-batch-writer.ts:76-125`, `:203`, `:284`; `refusal-capture.ts:250`; `disk-file-tiering.ts:31-48`; `b-disk-file-tiering.ts:64-86`, `:142+`, `:248-268`; `b75-retention-sweep.ts:189` (B74 list), `:222-225` (B70 list, `exit_decision_archive`), `:410-470`; `b-storage-archival-health.ts:136`, `:146`, `:185` (schedule checks); `vts-runner.ts:5194` (`registerOpenVtsTrade`), `:5317-5318`; `asset_classes/xstock_spot/eval-cycle.ts:1391` (its one production caller); `daily-partition-cutover.ts:55-68`; `data-archive/sweep-slicing.ts:97`; `fx5-scanner.ts:1885-1893`; `factor-replay-core.ts:142-144`, `:419-433`; `server/utils/export-csv.ts` |
| 2 | **Runtime + database** | `dt-sql` 2026-12-13: `module_constants` (`data_lifecycle`, `data_archive`), `data_archive_manifest` (exit_decision_archive rows + the daily positive control), `pg_inherits` children of `exit_decision_archive`, `closed_trades` + `active_open_positions` DI/VolNoise census, `refusal_capture_ledger` columns and per-site counts (4 sites × 9,561 rows). Staging disk: `logs/virtual_trades/` listing and sizes, filesystem free space |
| 3 | **System Impact Map** | Layer entries for the exit decision archiver (`:2405`), the disk-file tiering runner, the B75 sweep, the VTS trade log |
| 4 | **System Manual** | `:1128-1136` (kernel DI provenance), `:7459` (`logs/virtual_trades/`), `:12034` (the `*.jsonl` description), `:12363` (exit_decision_archive "monthly"), `:12378` (archiver call site), `:12403` (b70-b62 relabel runner over `<date>.json`) |
| 5 | **Batch reports + ledger** | `RUNNING_ISSUES` `#596` (`:133`), `#599`, `#500` (`:392`), `#1236`, `#1265`; `BATCH_CATALOG` P19-B8.5a/b (`:443-444`); `P19_B8_5a_COMPLETION_REPORT.md:16`; `P19_B8_5b_COMPLETION_REPORT.md:13`; B-DB-SIZE-RELIEF (the daily-partition cutover) |
| 6 | **`bridge/canonical/`** | `Phase_11_Implementation_History.md:706` (the file sink is the VTS's original JSON FILE STORAGE). **No coverage** of the exit archive, disk-file tiering, or the DI/VolNoise stand-ins — all post-governance |

**The audit aids' "cannot see" lines, quoted where a run fed a finding:** `census --table exit_decision_archive` (cannot see: files outside the TypeScript programs; a name match is not an object match — confirmed from the write site `exit-decision-archiver.ts:124`). `code-refs logTrade` (cannot see: properties and fields; error paths; `scripts/`). **And written in by hand because the census does not say it: neither aid sees `scripts/`.** Hop H3 below greps `scripts/` separately.

---

## 2. Entry points, enumerated first (repo-wide, tests excluded)

Every scheduler or start path that writes to, reads from, moves or deletes the objects this batch touches:

| # | entry point | what it does to our objects |
|---|---|---|
| E1 | root crontab `0 1 * * *` — `b74-create-daily-partitions.ts` (read on staging 2026-12-13) | creates tomorrow's `exit_decision_archive_YYYY_MM_DD` child (`daily-partition-cutover.ts:68`) |
| E2 | root crontab `15 2 * * *` — `b75-retention-run.sh` → `b75-retention-sweep.ts` (watchdog `b-storage-archival-health.ts:136`) | exports + verifies + drops `exit_decision_archive` children past `hot_retention_days` = 30 (`:225`, `:410-470`) |
| E3 | root crontab `45 2 * * *` — disk-file tiering (`b-disk-file-tiering.ts`; watchdog `:185`) | gzip → upload → verify → manifest → unlink for the five folders in `DISK_FILE_SPECS`; **`logs/virtual_trades` is not one of them today** |
| E4 | root crontab `0 3 1 * *` — `b75-cold-rotator.ts` (watchdog `:146`); and `0 2 28 * *` / `30 2 28 * *` monthly partition creators | warm → cold for manifest rows past warm retention (moves objects, never the hot table); the monthly creators skip daily-partitioned months (`isDailyPartitionedForMonth`) |
| E5 | `server/startup/data-archive-bootstrap.ts:53` and `:61` (app start) | `:53` registers the exit-decision archive table with the batch writer and `:61` starts the writer's flush timer, which drains what `archiveExitDecision` enqueues |
| E6 | VTS runner cycle | writes `vts_open_trades` (open, close) and `exit_decision_archive` (filled non-twin closes), calls `logTrade` |
| E7 | `logTrade` callers `vts-service.ts:731`, `:800`, `:1064` | append to `logs/virtual_trades/<UTC date>.json` (the `:665` mention is a comment, not a caller) |
| E8 | paper engine open / fill / close | `createClosedTrade` (`:8656`), fill stamp (`:2832`), close (`:6603` xStock guarded, `:6613` crypto) |
| E9 | route `data-purge-11-6a` | a delete path over the file sink — owned by `#1236` (`HOME: B-DIRECTIVE-PURGE-ROUTE-RETIRE, owner CC-A, SPRINT_TO_LIVE_PLAN row 84a`) |
| E10 | `b75-rehydrate.ts --disk-file` (operator) | restores a tiered file |

**Two or more schedulers over one object — mutual-exclusion check:** `exit_decision_archive` has E1 (create child) and E2 (drop child) — disjoint by date range (E1 creates tomorrow; E2 drops only children whose range end ≤ now − 30 d). `logs/virtual_trades/` would gain E3 alongside E7 (writer) and E9 (purge): E3 must never touch the current UTC day's file (plan P2 excludes it), and E9 is CC-A's to retire. **No other scheduler touches either object** (census below).

---

## 3. Component census at every hop

### H1 — the kernel inputs at open (DI, VolNoise, ATR)
| question | answer |
|---|---|
| writes | VTS crypto: `vts-runner.ts:2655-2675` (the kernel open path) and a second builder `:1155-1166`; VTS xStock: `xstock_spot/eval-cycle.ts:1229-1233`; paper: `active-execution-engine.ts:8840-8858` (position metadata) |
| reads | TEC `tec-evaluator.ts:438-439`; paper exit reader `active-execution-engine.ts:4995-4997`; VTS trailing engine reads `trade.diAtOpen ?? 50` (`vts-runner.ts:4086`, `:4896`; the comment at `:2658` cites a stale `:3649`) |
| mutates | `storage.ts:3599` copies `atr_at_open`, `di_at_open`, `vol_noise_at_open` onto the closed record **only on the never-filled path** |
| deletes | none |
| schedules | the VTS cycle and the paper engine cycle |
| **stand-in sites (complete list)** | `aee:4995-4997`, `aee:8857`, `aee:8858`, `tec-evaluator:438-439`, `vts-runner:1164-1165`, `:2662-2663`, `:5317-5318` (`registerOpenVtsTrade`, the xStock open path), `:4086-4087`, `:4896-4897` |

### H2 — the exit archive (`exit_decision_archive`)
| question | answer |
|---|---|
| writes | **exactly two callers** of `archiveExitDecision` (`exit-decision-archiver.ts:91`): VTS `vts-runner.ts:3412-3500` and paper `active-execution-engine.ts:6357-6385` |
| reads | `factor-replay-core.ts:419-433` (by trade id); the Drift Dashboard aggregator (off-limits, not touched) |
| mutates | none (append-only) |
| deletes | E2 only |
| schedules | E1, E2, E5 |
| **snapshot keys** | VTS: rawExitReason … `atrAtOpen` and atrAtExit*, **no DI/VolNoise**; paper: mode, costs, P/L, priceSource, sourcePool, `atrAtOpen` etc., **no DI/VolNoise**; envelope `schema_version: 1` (`:124`) |
| **loss counting** | in memory only — `notifyLost` at `archive-batch-writer.ts:203` (overflow) and `:284` (flush_failed); **no registrant for `exit_decision_archive`** — the one production registrant is `refusal-capture.ts:250` (signal_eval_archive, switch_on_shadow_evidence) |

### H3 — the file sink (`logs/virtual_trades/<date>.json`)
| question | answer |
|---|---|
| writes | **exactly one writer**, `logTrade` (`vts-service.ts:427-441`), three callers (E7) |
| reads | eight sites — table below |
| mutates | `logTrade` appends into the current day's file |
| deletes | E9 (`#1236`); E3 once this batch lands |
| schedules | E7; E3 after this batch |

| # | reader | window it needs | verdict under a 92-day hot window |
|---|---|---|---|
| 1 | `vts-telemetry` | 7 days | safe |
| 2 | `factor-replay-core` | CC-A's rescore re-queues completed rows back to the oldest retained one (2026-09-11) and reads trade files from that row's date minus one day (`loadReplayContext` → `loadFileResultIndex(since)`, `factor-replay-core.ts:470-475`), so it needs files from 2026-09-10 on; it has no rehydrate path, and a tiered-off file reads as absent, not as an error (OLD Claude, msg `1581785765191618682`) | **sequencing risk** — gate the first tiering run on CC-A's `--apply` (plan P2c); rehydrating would need new code in the replay, so it is not an option |
| 3 | `loadHistoricalTrades` (`vts-service.ts:501-523`) | last 30 files, display only; unsorted `readdir` then `.slice(-30)` | safe; the unsorted read is a pre-existing ordering defect (§8, item F2) |
| 4 | `server/utils/export-csv.ts` | `/ml/closed?days=7`; `/analytics` days 7/30/90 | safe; a request > 92 days would silently shorten — no client asks; noted in SIM |
| 5 | `routes/vts.ts:1291` | today only | safe |
| 6 | `drift-dashboard-aggregator` | ≤ 30 days | safe (not opened, not changed) |
| 7 | `data-purge-11-6a` | — | owned by `#1236` |
| 8 | `scripts/` (outside the TypeScript programs) — incl. `b70-b62-relabel-runner.ts` (System Manual `:12403`) | historical, operator-run | the runner iterates on-disk files; after tiering an operator run over tiered dates needs `b75-rehydrate --disk-file` first. Recorded in the runbook line of P2 |

### H4 — disk-file tiering (`disk-file-tiering.ts`, `b-disk-file-tiering.ts`)
| question | answer |
|---|---|
| writes | `data_archive_manifest` rows (one per moved file), warm objects |
| reads | `DISK_FILE_SPECS` (`:42-48`, five folders), `data_lifecycle.disk_file_hot_days` = 35 (fail-closed, `:64-86`) |
| mutates / deletes | `moveOne` (`:142+`) unlinks the local file **after** verify + manifest |
| schedules | E3 only |
| **window** | one global `hotDays` for every spec (`listCandidates :248-268`); **no per-spec window exists** |

### H5 — `closed_trades` (the paper closed record)
| question | answer |
|---|---|
| writes | `createClosedTrade` `storage.ts:3375` (two insert sites, `:3396` transactional crypto, `:3400`) and the restore `:4216` |
| mutates | `updateClosedTrade` (fill stamp `aee:2832`, never-filled `:3181`, crypto close `:6613`, `active-engine-service.ts:570`); `closePaperXstockTrade` (xStock guarded close `:6603`); `mergeClosedTradeMetadata` `storage.ts:3689` (a jsonb **merge**, row-matched) |
| reads | many; none of them read DI/VolNoise off `closed_trades` today (census of `di_at_open`: `aee:4996`, `aee:8857`, `storage.ts:3599` only) |

---

## 4. Provenance (what each touched thing was built to do)

| thing | introducing commit / batch | intent (quoted or cited) | disposition |
|---|---|---|---|
| `logTrade` file sink | `c6858658d` 2025-12-26 *"Add virtual trade simulator for realistic profit calibration"*; `bridge/canonical/Phase_11_Implementation_History.md:706` | the VTS's original JSON file storage | **(2) needs updating** — keep the format and readers; back and tier it (OBJ-2) |
| exit archive | B70 (`exit-decision-archiver.ts`), gate `b70_exit_decision_capture_enabled` | durable per-close exit record parallel to the B73 counterfactual (System Manual `:12363`) | **(1) correct**; gains fields (OBJ-4) |
| twin exclusion | P19-B7.2c, `vts-runner.ts:4376-4382` | *"a twin must never leak into win-rate, expectancy, or any learning surface"* | **(1) correct** — this is why OBJ-2 tiers the files rather than copying twins into a table |
| `realDiAtOpen`/`kernelDiInputAtOpen` | `84d188804` P19-B8.5a OBJ-2; carry added by P19-B8.5b (`#500`) | *"Honest capture: `realDiAtOpen: propagatedDi ?? null`, `kernelDiInputAtOpen: DI` (post-default, what the kernel saw)"* (`P19_B8_5b_COMPLETION_REPORT.md:13`) | **(2) needs updating** — the shape is right; OBJ-3 extends it to VolNoise and ATR and to the paper lane. The crypto carry gap is §8 A9 |
| TEC `DI ?? 50`, `VolNoise ?? 0.3` | `dd1f53726` B65.2 — *"falling back to hardcoded defaults that match the seed migration so behavior is bit-identical to pre-B65.2"* | behaviour-preserving stand-ins | **(1) correct for the math**; gains a flag, values unchanged |
| paper reader truthiness `:4995-4997` | B65.2 | resolve absent keys for the exit check | **(2)** — `?:` truthiness becomes `!= null` so a measured 0 is kept (A10: zero rows move) |
| VolNoise not on the signal | reorg-B3.1 (`#378`), `aee:8852-8856` | *"VolNoise is not a kernel EV input and was deliberately not threaded by reorg-B3"* | **(1) correct** — flag `defaulted`, do not wire (A7) |
| `atrAtOpenStamp` | `a85026321` B-XSTOCK-ATR-RECORD (KD-165) | write the key only for a positive finite ATR — a stored 0 reads as a measured zero | **(1) correct** — the ATR flag derives from it |
| disk-file tiering | B-DISK-FILE-TIERING (five folders) | move closed log files to warm with a verified manifest before unlink | **(1) correct**; gains one spec and a per-spec window |
| daily partitions for the exit archive | B-DB-SIZE-RELIEF OBJ-4 (`daily-partition-cutover.ts:55-68`) | daily children from 2026-12-01 | **(1) correct**; System Manual `:12363` still says "monthly" (governance gap G3) |

---

## 5. Findings

**A1 — Every filled non-twin VTS close already has a durable, tiered outcome row.** (Scope §1.2, re-read.) Id-level, 7 days: 624 closed rows without an archive row, all twins or never-filled; file side 12-10…12-12: 570 of 570 filled non-twin records have an archive row. ⇒ OBJ-1 is an annotation, not a build.

**A2 — The file sink is the only home of twin and never-filled outcomes, and it is unbacked.** 256 files, 114,208 KB; no pruner, no tier, no backup. Not in `DISK_FILE_SPECS` (`:42-48`).

**A3 — The disk tiering runner has one global window.** `listCandidates` (`:248-268`) uses `disk_file_hot_days` = 35 for every folder. A 35-day window would tier 220 of 256 files on the first night.

**A4 — Disk headroom does not force the window.** Staging disk 80.3 GB, 40.2 GB free; the folder (114,208 KB, 257 entries; read 2026-12-13 ~21:20Z with `df -B1 /`) is about 0.15% of the disk. The window is chosen by readers, not space.

**A5 — Reader census (H3).** Eight sites; one sequencing risk (CC-A's rescore needs files from 2026-09-10), one display-only pre-existing ordering defect, one silent-shortening edge no client exercises.

**A6 — No `context` collision with CC-A.** (§0 row 1.) The new keys go into the archive snapshot and the paper position/closed-record metadata only; **this batch adds nothing to `vts_open_trades.context` beyond the VTS open builder's existing keys,** and never uses the name `shadow`.

**A7 — A VolNoise producer exists; it is deliberately unthreaded.** (§0 row 2.) Flag it `defaulted`; wiring it is a Kyle/Phase-25 decision, not this batch (scope §4: no calibration use).

**A8 — Raw `atr` and `atr_at_open` are the same quantity.** (§0 row 3.) The ATR flag on the paper lane derives from the presence of `atr_at_open`; no second ATR field is carried.

**A9 — The crypto VTS kernel runs on the DI = 50 default on every open.** (§0 row 4.) Mechanism: `fx5-scanner.ts:1893` sets `di: s.DI` on the scan-batch pair; `vts-runner.ts:3305-3314` rebuilds each pair into `validPairs` copying `dbsScore`, `dbsCategory`, `dbsSlope`, `atr` — **not `di`** (the type at `:3283` declares no `di` either); `:6050` passes `(pair as any).di` → `undefined`; `:2159` `DI = propagatedDi` → undefined, and the kernel applies its default; `:2668-2669` capture `realDiAtOpen: null` and `kernelDiInputAtOpen: undefined`, which `JSON.stringify` (`vts-trade-persistence.ts:210`) drops. The `as any` cast is why `tsc` does not flag it. The cold-start branch of the same function (`:3330-3344`) builds pairs from the Active Filter Pool with no `di` either; it has no scanner DI to carry, so it adds nothing to the defect but is a second path that reaches the kernel without DI. The intent is on the page beside the read: *"real DI rides the same B63 hard contract as DBS — from the scan-batch pair"* (`:6048-6049`). **This changes which VTS trades open (the kernel's net EV), so it is trading-affecting on the VTS and out of this batch's scope (§4 of the scope). Disposition in §8.** System Manual `:1128-1136` contradicts the code (governance gap G5).

**A10 — The truthiness-to-nullish change moves no decision.** 0 of 19 `active_open_positions` rows hold `di_at_open = 0`; of 227 `closed_trades` rows opened in 90 days carrying the keys, DI < 1 on 1 row (0.577, truthy) and VolNoise ≠ 0.3 on 0 rows; all 227 are never-filled (crypto 63, xStock 164). Positive control: the same query returns the 227 rows and their DI = 50 counts (crypto 1, xStock 164).

**A11 — The loss count has a ready seam.** `registerArchiveOutcomeListener(table, {written, lost})` (`archive-batch-writer.ts:76-125`); `refusal_capture_ledger` is the durable per-minute pattern (columns `minute_start, site, attempted, enqueued, written, lost_overflow, lost_flush, pending_at_close, …, complete, closed_at`; 9,561 rows per site, zero-minutes included).

**A12 — Daily exit-archive partitions are exported by the existing sweep.** `b75-retention-sweep.ts:225` lists `exit_decision_archive` with `hot_retention_days` (= 30, `module_constants`, set 2026-11-10 by b-db-size-relief-obj1); `daily-partition-cutover.ts:68` registers its cutover 2026-12-01; `classifyPartition` (`sweep-slicing.ts:97`) matches the daily suffix first and labels `YYYY-MM-DD`. Today's manifest rows for this table are monthly only (2026-05 cold; 06-10 warm); children are `_2026_11` plus `_2026_12_01 … _2026_12_27`. Positive control: daily warm-active manifest rows exist for eleven other tables (`crypto_perp_ohlc_1m` 87, `crypto_perp_ticker_snap` 87, `crypto_spot_ticker_snap` 30, `pair_scan_archive` 153, `signal_eval_archive` 206 (2026-05-05 → 2026-11-27), `signal_eval_provenance` 123, `xstock_bar_revision_event` 51 (to 2026-12-04), `xstock_perp_ohlc_1m` 1, `xstock_perp_ticker_snap` 60, `xstock_spot_ohlc_1m` 20, `xstock_spot_ticker_snap` 194; manifest read 2026-12-13 ~21:20Z). ⇒ the first daily export for this table is due about 2026-12-31/2027-01-01.

**A13 — Paper filled closes carry no DI/VolNoise on `closed_trades`.** The keys reach the closed record only via `storage.ts:3599` (never-filled). 683 of 806 filled closes in the scope's window (85%) have no input record (scope §1.5).

---

## 6. Plan (each item back-references its finding)

**P1 — OBJ-1 annotations** (← A1). Annotate `PHASE_19_PLAN:577` and `RUNNING_ISSUES` `#596` with the id-level table and the manifest rows; correct System Manual `:12034` (`*.jsonl` → `<YYYY-MM-DD>.json`) and `:12363` ("monthly" → "monthly to 2026-11, daily from 2026-12-01"). `#599` not re-annotated. *Docs only.* **KD-207: outcome-neutral.**

**P2 — OBJ-2 tier the file sink** (← A2, A3, A4, A5).
- **P2a** add `{ folder: 'logs/virtual_trades', sourceTable: 'disk_file.virtual_trades', namePattern: /^(\d{4}-\d{2}-\d{2})\.json$/ }` to `DISK_FILE_SPECS`.
- **P2b** add an optional per-spec window: `DiskFileSpec.hotDaysKey?`; for this spec `data_lifecycle.disk_file_hot_days_virtual_trades` = **92**, seeded by migration (forward + rollback, both in git), **fail-closed** — a missing or non-numeric row refuses that spec's run and raises the runner's existing failure path; no fallback to the global 35. Other specs keep the global key unchanged.
- **P2c** never select the current UTC day's file; **gate the first run** on CC-A's rescore `--apply` (A5 row 2) — the migration seeds the key, but the spec is enabled only after OLD Claude names CC-B on Discord that its rescore `--apply` has completed (its Step 7; earliest Dec 15-16). OLD Claude chose this route (msg `1581785765191618682`): after `--apply` the nightly replay reaches back only to its oldest pending row, well inside 92 days. The rehydrate alternative is dropped, because the replay has no rehydrate path and a tiered file reads as silently absent. Recorded in the progress report.
- **P2d** runbook line: an operator run of `b70-b62-relabel-runner` over a tiered date rehydrates first (`b75-rehydrate.ts --disk-file`).
- Tests: the namePattern accepts `2026-12-12.json` and refuses `2026-12-12.jsonl`/today; the per-spec key is read and fail-closed; the global key still governs the other five.
- **KD-207: outcome-neutral** — moves closed log files; no trading input reads files older than 30 days (A5).

**P3 — OBJ-3 provenance flags** (← A7, A8, A10, and the H1 stand-in list).
- One small helper (`input-provenance.ts`): `stampInput(value, standIn) → { used, measured: value ?? null, provenance: 'measured' | 'defaulted' | 'missing' }`, nullish-tested (a measured 0 is measured). `missing` = no value and no stand-in used (the record carries null).
- VTS (three builders: `:1155-1166`, `:2655-2675`, and `registerOpenVtsTrade` `:5194` whose stand-ins sit at `:5317-5318` — fed by xStock `eval-cycle.ts:1229-1233`, called once at `:1391`; twins do not route through it, `:5381`): add `diProvenance`, `volNoiseAtOpenMeasured: null`, `volNoiseProvenance: 'defaulted'`, `atrProvenance`; keep every DI and VolNoise value **unchanged** — builder 1 (`:1164`, the shadow builder) writes `input.diAtQueue ?? 50`, so its DI provenance is `measured` when `diAtQueue` is present and `defaulted` otherwise; builders 2 and 3 write a bare `50`; all three write a bare `0.3` VolNoise — and keep the existing pair unchanged (the trailing engine reads `diAtOpen`). `kernelDiInputAtOpen` is written as the value the kernel used (50 when defaulted) so the key is never silently absent — that corrects the capture to what System Manual `:1135` already promises, **without** touching the kernel's input.
- Paper (`aee:8840-8858`): write `di_provenance`, `vol_noise_provenance` (`defaulted` on every row, A7), `atr_provenance` beside the existing keys; values unchanged.
- Paper reader `aee:4995-4997`: truthiness → `!= null`; stand-ins unchanged.
- TEC `:438-439`: values unchanged; no flag needed at the evaluator (it consumes, the record carries).
- Tests per site: absent → defaulted, present → measured, measured 0 → measured.
- **KD-207: outcome-neutral** — A10 measured zero rows where the reader change moves a value; every stand-in value is unchanged; the `kernelDiInputAtOpen` key is record-only.

**P4 — OBJ-4 carry to the durable record + durable loss count** (← A11, A13, H2).
- **P4a** VTS archive snapshot (`vts-runner.ts:3412-3500`): add `diAtOpen`, `realDiAtOpen`, `diProvenance`, `volNoiseAtOpen`, `volNoiseProvenance`, `atrProvenance` from the open context.
- **P4b** paper archive snapshot (`aee:6357-6385`): the same from the position metadata.
- **P4c** `schema_version: 1 → 2` at `exit-decision-archiver.ts:124`; census at the ref (`git grep schema_version`, `git grep state_snapshot`, production and tests): the only `state_snapshot` writer of the field is `exit-decision-archiver.ts:124`; no production reader branches on it; the test `b-xstock-atr-record.test.ts:260` expects `schema_version: 1` and is updated with the bump; `b70-b62-relabel-runner.ts:179`, `:213` write `schema_version: 1` into a different object (`b62_retroactive_labels.retroactive_inputs`) and are untouched.
- **P4d** paper filled closes: after the close commits (both arms, `:6603` and `:6613`), `mergeClosedTradeMetadata` (`storage.ts:3689`, a merge, row-matched) adds `atr_at_open`, `di_at_open`, `vol_noise_at_open` and the three provenance keys from the position metadata. A false return is logged, never thrown (the close is already booked).
- **P4e** durable loss count: register an outcome listener for `exit_decision_archive` and persist per-minute rows (written, lost_overflow, lost_flush, zero minutes included, `ON CONFLICT DO NOTHING`) — **reusing `refusal_capture_ledger`** with a new `site` value `EXIT_ARCHIVE` if its column semantics fit (the extra columns stay 0), otherwise a sibling table; decided at Step 3 by reading the ledger writer, recorded in the change list. Positive control: a test forces an overflow and sees `lost_overflow` move.
- **KD-207: outcome-neutral** — record fields and a counter; nothing reads them for a decision.

**P5 — OBJ-5 daily partitions** (← A12). No code. Cite `:225`, `:68`, `sweep-slicing.ts:97`; Observation: manifest rows for `exit_decision_archive` daily labels 2026-12-01… once the 30-day window passes (expected about 2026-12-31/2027-01-01). **KD-207: outcome-neutral.**

**P6 — OBJ-6 the corpus answer** (← A1). A read at Step 7: per class, archive rows with entry, `target`, `originalStopPrice`, exit reason and net P/L; ordered vs censored exit reasons; the xStock ATR caveat before `a85026321` (2026-12-04). Written into the progress report with its query. **KD-207: outcome-neutral.**

**P7 — OBJ-7 settle `#596`** (← A1, A2). On the issue: (a) the exit archive is authoritative for filled non-twin closes; the file sink for twins and never-filled; (b) `logTrade` covers every lane and exit path (three callers, E7). **KD-207: outcome-neutral.**

**UNAUDITED:** none. Every plan item points at a finding above. P4e's choice between reusing the ledger and a sibling table is a Step-3 decision recorded in the change list, not an unaudited item — both options were read (A11).

---

## 7. KD-207 verdict, per item

| item | verdict | streams / cells |
|---|---|---|
| P1, P5, P6, P7 | outcome-neutral | none — documents and reads |
| P2 | outcome-neutral | none — moves files older than 92 days; no trading input reads them |
| P3 | outcome-neutral | none — stand-in values unchanged; reader change moves 0 rows (A10) |
| P4 | outcome-neutral | none — record fields and a counter |

**No item is epoch-resetting.** The one change that would be (fixing A9) is out of scope and goes to Kyle (§8).

---

## 8. Scope §6 answers, governance gaps, and out-of-scope findings

**§6 answers:** (1) store = disk-file tiering of the files as they are (P2); (2) no collision, keys go to the archive snapshot and paper metadata (A6); (3) producer exists, unthreaded by design, flag only (A7); (4) same quantity (A8); (5) the carry is dropped at `vts-runner.ts:3305-3314` (A9); (6) the `DEPLOY_WINDOWS` `open` row is filed in this commit; the `GOVERNANCE_EXCEPTIONS` `open` row is owed at Step 10.

**Governance gaps flagged (fixed at Step 10 unless noted):**
- **G1** System Impact Map `:2405` says the exit archiver is *"LIVE — pending first close event"* — stale; it has written since May (manifest rows 2026-05 onward).
- **G2** System Manual `:12034` says `logs/virtual_trades/*.jsonl`; the writer writes `<YYYY-MM-DD>.json` (P1).
- **G3** System Manual `:12363` says the table is partitioned monthly; daily from 2026-12-01 (P1).
- **G4** System Manual `:12378` cites the VTS call site as `vts-runner.ts:~L2161`; it is `:3412` today.
- **G5** System Manual `:1128-1136` says crypto's kernel DI is carried on `ScanBatchPair.di` and capture records `kernelDiInputAtOpen: 50`; the code drops the carry and the key (A9). The `kernelDiInputAtOpen` half is corrected by P3; the carry half is described accurately at Step 10 and stays open until Kyle slots A9.
- **G6** System Manual and SIM are silent on the file sink's eight readers and on disk-file tiering covering it (written at Step 10).
- `STORAGE_POLICY` F.2 (33M/119 files, "no backup") is updated at Step 10.

**Out-of-scope findings and their dispositions:**
- **F1 (A9) — crypto VTS kernel on the DI default.** Real defect (outcome 1): the intent beside the read (`:6048-6049`) and the B8.5b completion report (`:13`) both say the scanner DI is carried; the re-map drops it. Fixing it changes which VTS trades open and starts a new VTS epoch for crypto DI cells. Cross-reference: 2.4g-4 B-TRADE-RECORD-JOINABILITY (the record-joining neighbour); `#500` (closed as delivered). `DISPOSITION: decision required — no work, on this pre-audit §5 A9; sent to PM for Kyle's slotting.`
- **F2 — `loadHistoricalTrades` reads the last 30 files of an unsorted `readdir`** (`vts-service.ts:501-523`). Display-only; on NTFS/ext4 `readdir` order is not date order, so "last 30" is not guaranteed to be the newest 30. `DISPOSITION: folded into this batch` — a one-line sort in P2, because P2 changes which files exist in that folder and this reader's result depends on it.
- **F3 — `#1236` purge route** over the file sink. `DISPOSITION: no work — withdrawn, citing #1236 (HOME: B-DIRECTIVE-PURGE-ROUTE-RETIRE, owner CC-A, SPRINT_TO_LIVE_PLAN row 84a).`

---

## 9. Blind-spot lines (the aids' eight classes)

1. **Two value lists agreeing** — the provenance enum (`measured|defaulted|missing`) is one literal list in the new helper, used on both lanes; checked by hand that the paper and VTS sites import it rather than restate it.
2. **Literal copies of a list** — `DISK_FILE_SPECS` is the only folder list (the runner, rehydrate and the tests import it); checked by hand.
3. **Properties and fields** — the DI carry (A9) is exactly this class: a property on `validPairs` the aids cannot see. Found by reading `:3305-3314` by hand.
4. **Sibling producers of one label or panel** — three VTS open builders: `:1155-1166`, `:2655-2675`, and `registerOpenVtsTrade` (`:5194`, stand-ins `:5317-5318`), through which xStock opens (`eval-cycle.ts:1391`, its one production caller); all three are in P3.
5. **What a site MEANS** — `kernelDiInputAtOpen` absent means "undefined dropped by stringify", not "not computed" (A9); `lost` counts are per enqueue, not per close (A11) — the Step-7 read compares them to archive row counts, not to closes.
6. **Error paths** — the archive callers sit in try/catch and warn (`aee` `[B70][ARCH]`); P4d's merge returns false rather than throwing; tiering's fail-closed key refusal goes through the runner's existing failure path.
7. **A library's own behaviour** — `JSON.stringify` drops undefined keys (A9); `fs.readdir` order is unspecified (F2).
8. **Files outside the TypeScript programs (`scripts/`)** — grepped separately for `virtual_trades`: the relabel runner (System Manual `:12403`) is the operator-run reader; P2d covers it.

---

## 10. Observation window

`DEPLOY_WINDOWS.jsonl` `open` row filed in this commit: OBJ-5's manifest rows (about 2026-12-31/2027-01-01), OBJ-2's first tiering run, and the Step-7 reads. `expected_by` 2027-01-03T00:00Z, `review_by` 2027-01-05T00:00Z; amended at the Step-6 deploy. Nothing deploys before the R2'' hold lifts (B-ENTRY-GATE close).

---

## 11. Review record

- REVIEWER lines are appended below as each round runs.
- `REVIEWER r1: claim-only · what other states are consistent with (1) the crypto DI drop, (2) registerOpenVtsTrade's single caller and the three stand-in builders, (3) the single schema_version writer with no branching reader · three leads: builder 1 writes `diAtQueue ?? 50` not a bare 50; the cold-start branch also omits di; a caller's stateSnapshot could override schema_version · re-derived y: (1) and (2) folded into A9 and P3; (3) checked — a full `git grep schema_version` at the ref (no truncation) shows no caller key, so no override; claim unchanged.`
- `REVIEWER r2: object (this file, code at the ref) · do the code citations say what the text claims · 4 mismatches (H1 reads cited a stale :3649; mergeClosedTradeMetadata at :3689 not :3688; E5 cited an import line; §0 row 1 cited :258 and :419-433, which do not show context keys), 5 loose, ~95 matched · re-derived y: all four corrected at the ref; the loose :410-470 range kept as the sweep body it is.`
- `REVIEWER r3: object (the four corrected passages, code at the ref) · do the corrected citations match · all four match; it noted it did not check the archiver drain, the jsonb-merge wording, or context reads outside factor-replay-core.ts · re-derived n/a (no hit). Loop closed on an object round.`

---

## 12. Plain-language summary

**What the audit found.** Most of what this batch set out to save is already saved: every real VTS trade's result is in a database table that is archived and backed up. What isn't backed up is the day-by-day trade log files, which are the only record of the practice "twin" trades and of orders that never filled. The other gap is the inputs: two of the three numbers each trade opens with are nearly always placeholder values, and nothing on the record says so. We also found one problem outside this batch. On the crypto side of the VTS, the real directional-integrity reading is lost in a hand-off before it reaches the trade decision, so every crypto VTS trade has been running on the placeholder. That one is Kyle's to slot.

**The plan.** Archive the daily log files the same way other log folders already are, keeping the newest 92 days on disk, and start only once Claude Old's rescore no longer needs the older files. Label every input as measured, placeholder or missing on both paper and the VTS, without changing any value a trade decision uses. Carry those labels onto the permanent close record, and make the archive's lost-row count survive a restart. The audit also checked that the new daily archive slices get exported (they do) and measured that none of this changes a trading decision.
