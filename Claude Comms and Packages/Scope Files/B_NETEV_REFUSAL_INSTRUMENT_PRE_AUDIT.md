# B-NETEV-REFUSAL-INSTRUMENT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Batch:** B-NETEV-REFUSAL-INSTRUMENT · row 152 (roadmap 25-15, `#205`) · owner CC-A (OLD Claude) · change-class: architecture
**Scope:** `B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md` · Step 1 PROCEED, Langston, Discord `1579088847642304674` (folded here, §0.2)
**Citation identity:** every `path:line` below is read at `origin/migration/aws-supabase` = `25796cfe1653938dac4501f76451a65d3c9d07db`. No cited file changed between the scope's ref `d5438d05c` and this one, nor between it and `b4957e4f1` (`git diff --stat` over `server`, `shared`, `drizzle`, `scripts/analysis`, `comms-infra`, the System Impact Map, the System Manual and the window register: empty). The audit aids (§2) were run earlier at `124c7f53e` (working tree), not at this ref; their hits were re-read here before use.
**Abbreviations used in citations only:** `so` = `server/services/signal-orchestrator.ts` · `rtb` = `server/core/rtb/ready_to_buy_service.ts` · `aee` = `server/services/active-execution-engine.ts` · `sea` = `server/services/data-archive/signal-eval-archiver.ts` · `abw` = `server/services/data-archive/archive-batch-writer.ts`.

🚨 **THIS BATCH DOES NOT ANSWER ROW 152's QUESTION.** It builds and proves the instrument; the study runs in A4 after row 125. Unchanged from the scope.

---

## 0. PREVIOUSLY STATED vs NOW (read this first)

### 0.1 Number and fact changes since the scope

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| N1 | "~8,500 NetEV rejects/day" at A1 (scope §6, from a code comment) | **0 Net-EV refusals at A1 over 2026-12-04..06** (archive rows `reject_stage='sqe'` with a Net-EV reason) | The figure is the comment at `so:1416` (dated 2026-08-07), never a measurement. Net-EV admission moved to the sign check and the open-gate backstop (System Manual :555, B8.5a); A1 now refuses on other gates. **Positive control (Step-2 ruling C-2):** the same read returns 4,007 `sqe` rows from the signal orchestrator over 12-04..07 (duplicate_pair_active 3,975, RegimeWeight 32), so the instrument can see A1 rows; zero of them are Net-EV. **Mechanism:** A0 (`so:1256`) returns before the SQE runs (`so:1355`), both inside `buildSizedSignalForStrategy` (`so:636`); an exploration admit (`so:1385`, 25-30 a day) leaves no row and a decline falls through to the A1 write (`so:1396`). 99.2% of A1 rows are concurrency refusals, so the study's denominator filters on `reason`. |
| N2 | Three paper refusal sites: A1, B1, C1 | **Four: A0 added** — the fill-policy refusal at `so:1256-1263` (`resolveFillPolicy` → `applyMakerTakerFillPolicy`, log tag `[B-CLASS-LEG-FILL-MODE][POLICY_REJECT]`) | It refuses on the same Net-EV numbers (taker and maker legs) and leaves **console only**. Measured on 2026-12-06: **3,254 lines 05:01-10:00Z and 1,989 lines 10:00-11:40Z** (crypto, about 650-1,190 an hour) — the largest Net-EV refusal stream in the paper pipeline. Population: `error`+`out` stream lines carrying the tag, one host, those two windows; single-day, not decision-grade. |
| N3 | A2 HF9 pre-filter "around :3687 (lead)" | **HF9 is post-enqueue, not a birth refusal** — not a Net-EV refusal site for this batch | Read at the ref; it filters after the RTB enqueue, on a different question. Disposition in §6 (F-1). |
| N4 | B1 "the RTB row is deleted" and "no durable record at all" | **B1 already has an id-carrying archive writer** — `_archiveRtbPrice` at `rtb:1520-1537` writes `gateDecision: {...gateDecision, rtbQueueId: signal.id, signalId: signal.signalId}` (`rtb:1532`) for the `rtb_price` / `rtb_price_shadow` stages — but **not** at the single Net-EV revalidation failure site `rtb:1301-1304`, which still writes only the text file | Langston's Step-1 catch. The fix is to **propagate the identity the B1 module already carries**, not invent one. The text-file rate is **16-159 lines a day** (staging, `logs/diagnostics/sqe_rejections.log` plus rotations, the days present on 2026-12-06). |
| N5 | C1 open gate "paper mode is SHADOW-only" | Unchanged, re-read: paper C1 at `aee:7583+` is shadow; the **exploration lane's** Net-EV-only acceptance at `rtb:1299-1300` is retained by design and is out of this batch | Re-derived at the ref. |
| N6 | OBJ-4: outcomes "graded Fill-bounded, Price-only or Unobservable per KD-184 r4 line 215" | **Grade names verbatim from line 215: "Data-blocked until refusal instrument passes", "Price-only for movement only", "Fill-bounded for economic bound"**; "unfillable" and "unobservable" are **reporting buckets**, not grades | The scope paraphrased; Langston ruled the names verbatim. OBJ-4 wording corrected here and in the Step-3 code. |
| N7 | Orchestrator path given as `server/core/...` in an earlier draft note | `server/services/signal-orchestrator.ts` | Path correction; the scope table already had it right. |
| N8 | (not stated) | **The signal id reaches no trade record.** Both `logExecutionAttempt` calls omit it: BLOCKED at `aee:7418`, OPENED at `aee:8755` (which carries `tradeId: trade.id`). The `execution_attempt_audit.signal_id` column exists (`shared/schema.ts:2517`) and is never written. | Measured on staging, 7 days to 2026-12-06: `execution_attempt_audit` OPENED 171 rows, 0 with a signal id; BLOCKED 5, 0. Positive control: the same operator found the id in 25 of 200 sampled `rtb_price_shadow` archive rows. **CORRECTED by Step-2 ruling C-3:** the earlier `closed_trades` / `active_open_positions` counts measured a column those tables **do not have**. The claim is two claims: (a) a **structural absence** — neither trade table has a signal-id column; (b) a **write-site gap** — `execution_attempt_audit.signal_id` (`shared/schema.ts:2517`, nullable, no foreign key) is never written. The OBJ-1 join is therefore two hops: refusal `signal_id` → `execution_attempt_audit.signal_id` → `.trade_id` → `closed_trades.id`. |
| N9 | B1 text file "is superseded … removed in this batch if Step 2's census finds no reader" | **Removal is a ruling ask, not an assumption.** The file write was deliberately **reconnected** by B-ENTRY-GATE (scope `:84` disposition "(3) reconnect — a durable record of refresh decisions"; pre-audit `:127` item P9) and given rotation by B-DISK-FILE-TIERING P9 | §9.5(b-ii): a Kyle-approved, Langston-reviewed decision exists. The durable archive record this batch adds is what that decision wanted; superseding it needs Langston's ruling. See §5 R-2. |
| N11 | System Impact Map P19-B5a section (`SYSTEM_IMPACT_MAP.md:2453`): the active-path archive hooks are "dormant until paper-active turns on — live-verified zero rows while in VTS/passive" | **That zero is pre-activation (written 2026-06-16) and is not current; it must not be cited for row 152's eligible-attempt denominator.** The fire-and-forget half stands. | Langston, Discord `1579093920560840715`, disposition 1: folded into the capture design (the denominator comes from OBJ-3's capture ledger, never from that sentence) and into the Step-10 SIM update (G-1). |
| N10 | (not stated) | **Refusal archive rows leave the live database after 15 days** (`signal_eval_archive.hot_retention_days = 15`; the switch-on evidence table keeps 90, provenance 30) | Read from `module_constants` on staging 2026-12-06. Rows are exported to warm storage, not lost, but the outcome step cannot join to them after 15 days. Shapes OBJ-4 (§4, P-6). |

### 0.2 Langston's Step-1 conditions and where each is discharged

| Step-1 condition (`1579088847642304674`) | Discharged at |
|---|---|
| B1 already has an id-carrying writer; reframe OBJ-1 as **propagate the existing identity**; the spine is `rtb_signals.signal_id` (varchar(100) NOT NULL, `shared/schema.ts:2266`) | N4, §3.1, P-1 |
| Flush loss is uncounted and overcounts its own message | §3.4 F-3, P-4 |
| OBJ-5(a) is the live path, record-to-record; the `#1265` labeller is untouched | P-8 |
| Publish (a), (b), (d) as discharged and (c) as **INCOMPLETE pending 8a**, listing the missing states, **no window date** | P-8, §7 |
| Grade names verbatim | N6, P-6 |
| Reuse the archive; measure whether a partial index or a column is needed | §3.3, P-2 |
| Honour KD-186 r4 line 139: record only the decision-time fields the replay proof cannot recover | §4 field contract |
| VTS excluded; stays a lead | §6 F-6 |
| Re-point the two B1 tests | P-3 |

---

## 1. Sources read (the six, named)

| # | source | what was read | result |
|---|---|---|---|
| 1 | **Code at the ref** | `so` :945, :1256-1263, :1395-1416; `rtb` :1197, :1299-1304, :1520-1537, :1572, :1607-1617; `aee` :7418, :7583-7610, :8745-8760, :8856; `sea` :12-48, :110-130, :279, :338-348; `abw` :32-34, :135-153, :192-215, :221; `server/services/data-archive/archive-config.ts` :15, :35, :84; `server/core/metrics/calibration-epoch.ts:60`; `server/services/market-scanner.ts:497`; `shared/schema.ts` :2266, :2511-2530; `server/scripts/b75-retention-sweep.ts:219` | Read, not grepped. Findings §3, §6. |
| 2 | **Runtime + database** | staging out/error streams (A0 tag counts), `logs/diagnostics/sqe_rejections.log*`, `signal_eval_archive` 1% sample (`q152c`), side-quote density (`q152d`), trade-record id census, `module_constants` retention rows | §0, §3.3, §4. |
| 3 | **System Impact Map** | row 6 (`SYSTEM_IMPACT_MAP.md:2393`, "Signal eval archiver (admitted-only in v1; reject_stage hooks → B70.1)", with the `#206` decision-provenance gap); row 16 app log rotation (`:2647`) | Row 6 is stale and silent on the RTB price stages and on any refusal identity: governance gap G-1. |
| 4 | **System Manual** | §3 Net Expectancy Kernel (`:301`), §4 Trade Expectancy Gate (`:355`), P1c (`:543`), `:555` (B8.5a: Net-EV admission is a sign check in the SQE; the [11.8B] open gate is a STILL-BLOCKS drift backstop whose EV_REJECT is the gates-drifted alarm) | Consistent with N1. Silent on A0 as a Net-EV refusal and on any refusal record: governance gap G-2. |
| 5 | **Ledger + batch reports** | `RUNNING_ISSUES` `#205`, `#206`, `#578`, `#1265`/`#1266`; B-ENTRY-GATE scope + pre-audit; B-DISK-FILE-TIERING change list (:689, :713); B-EVIDENCE-SINK pre-audit (`5516aaa82`); B-NEW-53 (`b1dbb2c43`); `STORAGE_POLICY.md:117` | Found the B-ENTRY-GATE reconnect (N9). No prior decision covers A0, the trade-record id gap or the attempt/outcome record. |
| 6 | **`bridge/canonical/` + origin archaeology** | `git log -S logSqeRejection --reverse` → `ed7d602eb` (2025-12-17) and its attached directive `attached_assets/Pasted-Directive-8-8-4-A3-R2-…txt:33` ("diagnostic log … sqe_rejections.log … Provides evidence if NGC collapse persists"); `bridge/canonical/` searched for the refusal log and the archive | The file was born as a diagnostic for one investigation (NGC collapse), later reconnected as a refresh-decision record. `bridge/canonical/` has **no coverage** of refusal recording or of the archive — a finding in itself: the original design never had a refusal record. |

---

## 2. AUDIT AIDS RUN

**Ref caveat:** all runs below were made at `124c7f53e` with my working tree, not at the graded ref. Every hit used in this document was re-read at `25796cfe1`.

| run | command | used for |
|---|---|---|
| census | `node scripts/crew-tooling/census.mjs --path server/services/signal-orchestrator.ts` (and the same for `rtb`, `abw`, `sea`, `archive-config.ts`) | entry points, §3.2 |
| history | `node scripts/crew-tooling/history.mjs <each of the five paths> --ref origin/migration/aws-supabase` | provenance, §1 row 6 |
| code search | `node scripts/crew-tooling/code-refs.mjs <symbol>` for `archiveSignalEval`, `_archiveRtbPrice`, `logSqeRejection`, `resolveFillPolicy`, `buildSizedSignalForStrategy`, `enqueueArchiveRow`, `flushTable`, `signalEvalEnabled`, `takeArchiveId` | writers and readers, §3 |

Every hit was followed or marked not relevant: the `refs_*` outputs list only declaring files and their callers; the two test-file hits for `logSqeRejection` are the B-ENTRY-GATE tests (P-3); the `scripts/analysis/*.sql` hits are read in blind-spot class 1.

**Census "cannot see" lines (verbatim from the tool):**
- type-aware uses: --path and --table run no language-server search, so readers of the target are seen only as import edges (leg 2) or raw text (--table)
- string-keyed access (obj[name], route strings, config keys, JSON)
- shell, Python and systemd files are read for entry-point lines only, never as importers
- import() with a computed path, and require() of a computed path (no edge in the reach graph)
- routes reached by HTTP string (an API path is reach by request, not by import)
- systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption
- entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register (setTimeout chains, event listeners, queue consumers)

**History "not covered" line (verbatim in substance):** batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path; phase-scoped sub-batch ids; ledger basename matching.

**Written by hand (the census does not say it): the aids do not read `scripts/`.** The `scripts/analysis/*.sql` readers below were found by `git grep`, not by the census.

### The eight blind-spot lines

| class | this batch |
|---|---|
| 1. two value lists agreeing (type vs enum / literal list / Set) | **TOUCHED.** The `RejectStage` union (`sea:117-130`) is TypeScript-only; `reject_stage` is free text in the database (comment `sea:125-129`; a third, unenforced copy is the column comment in the creating migration, `2026-05-05-b70-data-archive-tables.sql:95`, which is an applied migration and is not edited). The existing `'rtb'` stage is the RTB confidence-drop capture (`rtb:2245`, P19-B5a), not a Net-EV refusal, and carries no signal id. Compared by hand: no other server, client or shared literal list of `reject_stage` values exists except the union and the parameter type at `rtb:1520`. The only literal-filtering readers are three files in `scripts/analysis/` — `b1250_step7_five_session.sql`, `b1250_step9_reread.sql`, `b_xstock_fee_contract_deploy_baselines.sql` — and they filter on `'admitted'` and `'entry_fill'` only, so the two new stages (`fill_policy` for A0, `rtb_revalidate` for B1) do not change their results. `SQE_CANONICAL_GATES` (`server/services/active-funnel-tracker.ts` ~:70-87) is a separate in-memory gate-token list fed by the in-memory path, not the archive; the new archive rows must not be counted into it (P-2 adds no funnel emit). |
| 2. literal copies of a list | **TOUCHED**, same lists as class 1; no copy found beyond those named. |
| 3. properties and fields | **TOUCHED.** `gate_decision` JSON keys (`signalId`, `rtbQueueId`, `reason`) are read by hand at every writer. The Filter Diagnostics count `netEvBelowFloor` comes from the in-memory reason `'net_ev_rejected'` (`server/routes.ts:7806-7840`), while the archive key is `gate_decision.reason = 'net_ev_below_floor'`: two names for one fact, recorded, not changed. |
| 4. sibling producers of one label or panel | **TOUCHED.** Filter Diagnostics reads in-memory `nullReasonAggregate`; the drift aggregator (`server/services/drift-dashboard-aggregator.ts:856`, `:891`) only counts tables. Neither is fed by the new rows; neither changes. |
| 5. what a site MEANS | **TOUCHED.** A0 refuses before the SQE; A1 is the SQE; B1 is the RTB re-check; C1 is a shadow drift alarm in paper. Each record names its site so a study cannot pool them by accident (field `site`, §4). |
| 6. error paths | **TOUCHED.** Archive writes are fire-and-forget; loss modes in §3.4. |
| 7. a library's own behaviour | N/A — no library behaviour is relied on beyond Postgres `ON CONFLICT DO NOTHING` (P-6), which is standard and tested in the B-EVIDENCE-SINK precedent. |
| 8. files outside the TypeScript programs (`scripts/`) | **TOUCHED.** The three analysis SQL files above; and host crontabs, timers and scripts on staging and Helsinki are not in the repo — **read at Step 2 (§3.5): no reader on either host; the only hit is the installed rotation config.** |

---

## 3. AUDIT — census at every hop

### 3.1 The identity spine (OBJ-1)

- **Minted once:** `signalId = generateSignalId(rawSignal.symbol, strategyId)` at `so:945`, before A0 and A1. It is in scope at both refusal sites.
- **Carried:** `rtb_signals.signal_id` (varchar(100) NOT NULL, `shared/schema.ts:2266`) holds it for every queued signal; `_archiveRtbPrice` copies it into the archive at `rtb:1532`.
- **Dropped:** A0 and A1 archive no id (A0 writes nothing durable at all); B1's Net-EV failure at `rtb:1301-1304` writes only the text file; C1's `emitEvReject` carries no id; and **no trade record carries it** (N8).
- **Who writes the id:** exactly one minting site (`so:945`). **Who reads it downstream:** the RTB row and the price-stage archive only. **Who mutates it:** none found. **Who deletes:** the RTB row is deleted on a B1 failure (the id survives only in the text-file line); archive partitions leave the live database at 15 days (N10).
- **The 124b two-level id (accepted from ANALYST §12, r2 at `783409a9e`):** `evaluationId` (pair × cycle × lane) is minted at `collectAdaptiveBatch` (`server/services/market-scanner.ts:497`) and is the **parent**; `signalId` is the **attempt** id. Row 152 reserves an `evaluation_id` field and propagates it where it exists; until 124b lands it is null **and counted**, never inferred. **The OBJ-1 proof rests on `signalId` alone.**

### 3.2 Entry points, enumerated first (repo-wide, tests excluded)

| component | entry points found | statement |
|---|---|---|
| signal orchestrator | `setInterval` `so:491` (evaluation timer), `so:496` (weights refresh) | **exactly one** evaluation entry point reaches A0 and A1 |
| RTB service | `performanceMonitor.start()` `rtb:609`; reached by a dynamic import at `server/routes.ts:4850` | the revalidation failure has **exactly one** site, `rtb:1301-1304` |
| archive batch writer | `setInterval` `abw:221` (flush timer), via `server/index.ts:1266` → `data-archive-bootstrap.ts:23` | **exactly one** flush loop |
| signal-eval archiver | none of its own | called only by the writers above |

Two or more schedulers over one component: none found, so no mutual-exclusion check is owed. The census cannot see `setTimeout` chains or event listeners (its own line, above); the two RTB refresh mechanisms that once ran together were checked by reading `rtb` directly, and only one reaches `rtb:1301`.

### 3.3 The archive as the home (OBJ-2)

- `signal_eval_archive` columns (`drizzle/migrations/2026-05-05-b70-data-archive-tables.sql:84-103`) have no id column; the RTB price stages already put `signalId` inside `gate_decision`.
- **Volume** (1% sample of the 2026-12-05 partition, `q152c`, estimated ×100; single day, not decision-grade): `pre_filter` about 1.65 million rows a day; `rtb_price_shadow` about 400 a day, all carrying `signalId`.
- **CORRECTED by Step-2 ruling C-1 — the added volume is not "a few thousand a day".** A0 alone measured **1,639 an hour, peak 2,231** (`out.log`, 10:00-12:24Z on 12-06, 3,933 lines, every one `maker_not_positive`, 45 symbol/strategy pairs) ⇒ **about 15-40 thousand rows a day from A0.** Storage at the measured average row size (`sqe` 449 B, `rtb_price_shadow` 899 B): **about 7-36 MB a day**, plus the index and the outcome table, held 15 days. **The record is per cycle**: one refused pair re-refused every cycle is many rows and one decision, so the row count is **not** the study's count of independent blocks.
- ⇒ **A partial expression index covers the join** (R-4, approved): keyed `((gate_decision->>'signalId')) WHERE gate_decision ? 'signalId'`. `gate_decision` is JSONB (`2026-05-05-b70-data-archive-tables.sql:101`); an index on the partitioned parent propagates to every partition (`b74-create-daily-partitions.ts:69`, `b70-create-monthly-partitions.ts:68`). Against 1.65 million unindexed `pre_filter` rows a day, a new column would widen every row of the largest stage for nothing. **Decision: partial expression index, no column** (P-2).
- **Readers of the archive:** the retention sweep (`server/scripts/b75-retention-sweep.ts:219`), the monthly partition creator, the table export, the daily partition cutover, the drift aggregator count, and the three analysis SQL files (class 1). None filters on a stage this batch adds.

### 3.4 Capture-loss modes (OBJ-3)

| mode | where | counted today? |
|---|---|---|
| queue overflow | `abw:135-153`, queue max 50,000 (`abw:34`) | yes, counted |
| flush failure | `abw:192-215`; message at `:212` says "(N rows dropped)" | **no** — not counted, and the message's N is the whole drained chunk even when part of it was written (F-3) |
| missing asset-class stamp | caller-side skip, e.g. `rtb:2235-2252` (`[P19-B6.5d][ARCH][STAMP_MISSING]`) — the row is not written rather than mislabelled | **no** — console warning only; the new writers keep the refuse-not-mislabel rule and **count** each skip (P-4) |
| capture kill switch | `signalEvalEnabled` (`archive-config.ts:35`, `:84`, seed `b70_signal_eval_capture_enabled`) | no — a switched-off interval looks thin, not incomplete |
| id block | `sea:338-348` | partial; the scope's earlier wording overstated it (it blocks rows without an archive id, not rows without a signal id) |

### 3.5 The B1 text file (rule 18 / §9.5(a-ii) state-write census)

- **Writer:** exactly one, `logSqeRejection` (`rtb:1607`, append at `rtb:1612`, failure warning at `:1617`).
- **State it writes:** `logs/diagnostics/sqe_rejections.log` on staging.
- **Readers in the repo:** none in server, client or shared code. The two tests (`server/tests/unit/b-entry-gate-refresh-logs.test.ts:57-67`; the comment at `b-entry-gate-inc-b.test.ts:47`) assert the write itself. The logrotate stanza (`comms-infra/staging/logrotate-dawntrader-app.conf:81`) rotates it. Documented at `STORAGE_POLICY.md:117` and `SYSTEM_IMPACT_MAP.md:2647`.
- **Readers outside the repo (read 2026-12-06 ~12:20Z, both hosts):** none. Staging: crontabs of `root`, `deploy`, `dtapi`; `/etc/cron*`, `/etc/systemd`, `/lib/systemd/system`, `/etc/logrotate.d`, `/usr/local/bin`; 121 top-level scripts under `/root` and `/home/deploy` outside the app checkout — zero name it. The one hit is `/etc/dawntrader/logrotate-app.conf`, the installed copy of the repo rotation stanza (a rotator, not a reader; B-DISK-FILE-TIERING P9 installs it there, deliberately outside `/etc/logrotate.d`). Helsinki: `/usr/local/bin`, `/opt/discord-bridges`, `/etc/cron.d`, `/etc/systemd/system`, top-level `/root` scripts, root crontab — zero. **Controls:** the staging root crontab returned 14 lines with 13 known-word hits; Helsinki `/usr/local/bin` returned three scripts naming the staging host. **Cannot see:** an ad-hoc human or reviewer `tail` of the file, and scripts deeper than two directories under the home folders. The file is 132,756 B, last written 2026-12-05 17:28Z.
- **Provenance:** born `ed7d602eb` as a one-investigation diagnostic; **deliberately reconnected by B-ENTRY-GATE** as a durable record of refresh decisions (N9). ⇒ **No removal without Langston's ruling (R-2).**

### 3.6 The trade-record join (OBJ-1 proof needs it)

- **CONFIRMED (Step-2 ruling C-5):** `signal` is in scope at both calls, `aee:7418` and `aee:8755`, inside `executeSimulatedTrade` (`aee:7276`); the promote path reaches it at `aee:7205`/`:7259`/`:9151`; C1 at `aee:7596`. `signalId` is optional on the signal type (`aee:7281`): **if it is ever absent the write refuses fail-closed and is counted — never a null row.**
- **The join is two hops** (C-3): refusal → `execution_attempt_audit.signal_id` → `.trade_id` → `closed_trades.id`. `execution_attempt_audit` holds 492,434 rows (2025-12-02..2026-12-06) with **no retention key and no sweep**; it becomes load-bearing for this join, so the System Impact Map marks it so at Step 10. Its retention question goes to Kyle via PM (Langston did not place it).
- The column comment at `shared/schema.ts:2517` says "reference to trading_signals.id"; the value to be written is the attempt id from `generateSignalId`. **No reader filters on this column** (`server/storage.ts:4706-4756` filter on mode, decision, symbol, strategy, created time). The comment is updated with the write.

### 3.7 Side quotes for the outcome (OBJ-4)

Density, one hour each (`q152d`; single-hour, not decision-grade):

| source | rows per symbol per hour |
|---|---|
| crypto spot ticker snapshots (2026-12-05 12-13Z) | 73.4 |
| xStock spot ticker snapshots (Thu 2026-12-04 15-16Z) | 732.5 |
| crypto 1-minute bars (2026-12-05 12-13Z) | 23.3 |

⇒ xStock refusals can be priced from a quote seconds old. **CORRECTED by Step-2 ruling C-9: "about 50 seconds apart" was a mean over a skewed spread.** Crypto quote gaps measured: p50 9.3 s, p90 70.5 s, p99 561.6 s, max 2,523.8 s, mean 38.4 s. The tail is what binds the crypto grade (`#205`'s density limit), so the contract carries a stated **age ceiling** above which a row grades Data-blocked (§4).

---

## 4. Design that falls out of the audit

**Row 125 field contract (NEW Claude consumes this).** One refusal record, decision-time fields only — those the replay proof cannot recover (KD-186 r4 line 139):
`signal_id`, `evaluation_id` (null and counted until 124b), `site` (A0 | A1 | B1 | C1), `decided_at`, `symbol`, `asset_class`, `strategy`, `mode`, `net_ev`, `net_ev_taker`, `net_ev_maker`, `fill_policy`, `reason`, `calibration_epoch` (from `getCalibrationEpoch('paper_sim', class)`, `server/core/metrics/calibration-epoch.ts:60`), `source_pool`, `admission_basis`.
**Outcome fields** (written once by the resolver): `grade` (the three line-215 names, N6), `entry_ref_price`, `entry_ref_receipt_age_ms`, `exit_reason`, `gross`, `net`, `fees`, `frozen_at`. **`signal_id` is NOT NULL in the outcome table** (C-5).
**Receipt age, not venue age (C-8):** the quote time is `crypto_spot_ticker_snap.captured_at`, which is **our receipt clock** with no source discriminator; the field name says so, and a Fill-bounded grade never inherits staleness we did not measure. The venue-side discriminator is row 14a's work, not this batch's.
**Age ceiling (C-9):** a refusal whose side quote is older than the stated ceiling grades **Data-blocked**. The ceiling is set at Step 3 from the measured gap tail (§3.7), stated in the contract with its basis, and is a DB-governed constant (no code default).

**The outcome resolver (OBJ-4).** No ticker read on the hot path. A resolver joins each refusal to the side quote **at or before** `decided_at` (buy on the ask, sell on the bid), records the quote's receipt age, applies the age ceiling, walks the same stop and target with the per-class fees (`#1010`), and writes the outcome **once**. Because archive rows leave the live database at 15 days (N10), the outcome table **copies the decision fields it needs** and the resolver must freeze each outcome inside that window; an outcome not frozen by day 14 is written as the `pending/expired` state, not dropped.

**The outcome record (ruling ask R-1).** An insert-once table keyed uniquely on the refusal identity (`signal_id`, `site`, `decided_at`), written with `ON CONFLICT DO NOTHING`, so a duplicate is refused by the database and a drop shows as a missing key — the two OBJ-5(b) detections. Precedent: B-EVIDENCE-SINK (`5516aaa82`) justified a separate table on schema grounds. This is an outcome store, not a second input store, so it does not cut across Langston's one-layer ruling on `#206`.

**The capture ledger (ruling ask R-1, same table family).** Per-chunk flush counters (written, failed) and **one row per minute per site** (C-6: the flush runs every 5 s, `abw:30`, so a per-flush ledger would be about 69,000 rows a day; per minute per site is at most 4 × 1,440 = 5,760 rows a day). A minute with any failure, overflow, stamp-missing skip or kill-switch-off time is marked incomplete. **The minute that LOST the row is marked, not the minute that logged the warning** (C-7: overflow warns only every 100th drop, `abw:147`).

---

## 5. Implementation plan (each item points back at its finding)

| # | item | from | objective |
|---|---|---|---|
| **P-1** | Pass `signalId: signal.signalId` in both `logExecutionAttempt` calls (`aee:7418`, `aee:8755`); update the column comment at `shared/schema.ts:2517`. Reserve and propagate `evaluationId` where present. | N8, §3.1, §3.6 | OBJ-1 |
| **P-2** | Archive A0 (new stage `fill_policy`); add `signalId` to A1's existing `sqe` archive row (P19-B5a hook); route B1's failure at `rtb:1301-1304` through the existing `_archiveRtbPrice` with new stage `rtb_revalidate`; add `signal_id` to `switch_on_shadow_evidence` for C1 (migration **and** rollback file, both in git). Extend the `RejectStage` union. Partial expression index `((gate_decision->>'signalId')) WHERE gate_decision ? 'signalId'` on the partitioned parent (R-4). The `rtb_revalidate` row carries `final_score` (the refreshed score in scope at `rtb:1304`) **and** `reason` — `_archiveRtbPrice` (`rtb:1524-1535`) passes no final score today (R-2 condition 1). No funnel emits. | N2, N4, §3.3, class 1, R-2, R-4 | OBJ-2 |
| **P-3** | B1 text file: **REMOVE under rule 18 (R-2 ruled), only after both conditions hold:** (1) the `rtb_revalidate` row carries everything the text line carries (timestamp, symbol, strategy, final score, reason, signal id — `rtb:1612-1614`); (2) durability — the warm-export path for the new stage is named and `signal_eval_archive` is confirmed in `data_archive_manifest`, otherwise removal shortens the record from years (text file `size 10M / rotate 5 / compress`, `logrotate-dawntrader-app.conf:81-90`) to 15 days. Then: remove `logSqeRejection`, re-point the two B-ENTRY-GATE tests at the archive record, update `STORAGE_POLICY.md:117`, `SYSTEM_IMPACT_MAP.md:2647` and the logrotate stanza, log the removal in `DELETED_COMPONENTS_LOG.md`, and re-install `/etc/dawntrader/logrotate-app.conf` from the edited stanza per the `comms-infra/staging/README.md` install map (`dt-deploy` does not install it). | N9, §3.5, R-2 | OBJ-2 |
| **P-4** | Count flush failures per table and per chunk, **both sides** (C-7: `totalFlushed += drained.length` at `abw:201` runs only on full success, so a partial failure undercounts written AND overcounts dropped); correct the "(N rows dropped)" message to the rows actually lost; count missing-stamp skips and absent-`signalId` refusals at the new writers; record kill-switch-off minutes. | §3.4 F-3, C-5, C-7 | OBJ-3 |
| **P-5** | Capture ledger: one row per minute per site (C-6, about 5,760 rows a day at most); incomplete flag on the minute that lost the row. | §3.4, R-1, C-6, C-7 | OBJ-3 |
| **P-6** | Outcome resolver and insert-once outcome table (§4): `signal_id` NOT NULL, grade names verbatim, receipt age, age ceiling, freeze inside the 15-day window. | N6, N10, §3.7, R-1, C-5, C-8, C-9 | OBJ-4 |
| **P-7** | Calibration epoch on every record from `getCalibrationEpoch`. | §4 | OBJ-2 |
| **P-8** | Release proof: (a) one known refusal replayed on the **live path**, record to record, `#1265` labeller untouched; (b) a forced drop and a forced duplicate detected; (d) a forced incomplete interval visible. **(c) is published INCOMPLETE pending 8a**, missing states named: `filled` and `never-filled` (need 8a's fill-stage interface) and the window-level accounting (held behind 119a and `#1265`/`#1266`, KD-186 r4 line 17). **No window date.** | Step-1 ruling | OBJ-5 |
| **P-9** | Study plan record, instrument half (STUDY_FRAMEWORK §1-4), frozen with a UTC stamp at release. | scope OBJ-6 | OBJ-6 |
| **P-10** | Governance: SIM row 6 rewritten (refusal stages, the identity, the outcome table, capture ledger), and `execution_attempt_audit` marked load-bearing for the join (C-3); System Manual §3, §4 and P1c gain the refusal record and A0 as a Net-EV refusal site; `SPRINT_TO_LIVE_PLAN.md:480` row 125 grade names corrected to KD-184 r4:215 (C-4). | G-1, G-2, C-3, C-4 | Step 10 |

**UNAUDITED:** none. Every item above traces to a finding in §0 or §3.

### Ruling asks for Langston

- **R-1** — the insert-once outcome table plus the capture ledger as the one new table family (outcomes and capture accounting, not inputs).
- **R-2** — the B1 text file: the durable archive record supersedes what B-ENTRY-GATE reconnected it for; remove it under rule 18, or keep it with a named reader?
- **R-3** — the observation-window row (§7).
- **R-4** — partial index, no column (§3.3).

---

## 6. Findings outside the scope, each with a disposition

| # | finding | disposition |
|---|---|---|
| F-1 | HF9 filters after the RTB enqueue (N3) | **2 — added to an existing item:** recorded on `#578` / row 79 (legacy `TradingEngine` removal), where the post-enqueue path is already under review |
| F-2 | `pair_exclusivity` appeared in the refusal census as a candidate site | **5 — withdrawn:** it is not a Net-EV refusal; it refuses on concurrency (read at the ref) |
| F-3 | Flush failure is uncounted and its message overcounts | **1 — folded in** (P-4) |
| F-4 | Trade records never carry the signal id | **1 — folded in** (P-1) |
| F-5 | SIM row 6 stale; System Manual silent on A0 and refusal records | **1 — folded in** (P-10) |
| F-6 | VTS refusal sites (A3-A5) | **lead only, out of scope** — the VTS is a separate system (CONDUCT §4); not studied here |
| F-7 | B1 text-file removal conflicts with the B-ENTRY-GATE reconnect | **1 — folded in:** Langston ruled REMOVE under rule 18 with two conditions (R-2, §11); carried by P-2 and P-3 |

`REVIEWER: claim-only · what other states of the world are consistent with these objects · hits: A0 not durable; flush chunk-loss miscount; id-block overstated; live EV_REJECT arm durable; single revalidate site · re-derived y` (Step-2 fresh-reader pass on the refusal-site census).

**NOT RE-READ by a fresh reader (Langston is the second pass):** the trade-record absence (N8); the side-quote density figures (§3.7); the OBJ-4 resolver design claims (§4).

---

## 7. Observation window

The proof window opens at the **first end-to-end verified capture** after deploy (KD-184 r4 line 168), so it has no start date yet. Following the B-DB-UNREACHABLE-POSTURE precedent, its `open` row is filed in this commit in `1-system-manual/DEPLOY_WINDOWS.jsonl` with `until_event` = deploy, then the first verified capture, then the OBJ-5 proof run; a deploy before this batch's own disturbs nothing; after it, a restart during the proof run voids that run's interval (it is re-run) and is otherwise welcome, because OBJ-3 counts capture loss. **R-3 confirmed as filed (§11);** the register row's `opened_at` is when the ROW opened, not when the observation opens — an `amend` row (`detail`, 2026-12-06T13:05Z) says so in the register itself.

---

## 8. Governance gaps found

- **G-1** — SIM row 6 (`SYSTEM_IMPACT_MAP.md:2393`) still says "admitted-only in v1" and is silent on the RTB price stages and any refusal identity; the P19-B5a section (`:2453`) still carries the pre-activation "zero rows" reading (N11).
- **G-2** — System Manual §3/§4/P1c are silent on A0 as a Net-EV refusal and on any refusal record.
- **G-3** — the column comment at `shared/schema.ts:2517` names a reference that has never been written.

---

## 9. Queries (for re-derivation)

`q152c` — archive volume by stage, 1% repeatable sample:
```sql
select source, reject_stage, (gate_decision ? 'signalId') has_sid, count(*) n_sample, count(*)*100 est_day
  from signal_eval_archive_2026_12_05 tablesample system (1) repeatable (152) group by 1,2,3 order by 4 desc limit 30;
```
`q152d` — side-quote density, one hour per source:
```sql
select 'crypto_spot_ticker_snap' t, count(*) n, count(distinct symbol) syms, round(count(*)::numeric/nullif(count(distinct symbol),0),1) per_sym_per_h
  from crypto_spot_ticker_snap where captured_at >= '2026-12-05 12:00Z' and captured_at < '2026-12-05 13:00Z'
union all
select 'xstock_spot_ticker_snap (Thu 12-04 15-16Z)', count(*), count(distinct symbol), round(count(*)::numeric/nullif(count(distinct symbol),0),1)
  from xstock_spot_ticker_snap where captured_at >= '2026-12-04 15:00Z' and captured_at < '2026-12-04 16:00Z'
union all
select 'crypto_spot_ohlc_1m', count(*), count(distinct symbol), round(count(*)::numeric/nullif(count(distinct symbol),0),1)
  from crypto_spot_ohlc_1m where interval_begin >= '2026-12-05 12:00Z' and interval_begin < '2026-12-05 13:00Z';
```
Retention: `select module_name, constant_name, value from module_constants where constant_name like 'signal_eval_archive%' or constant_name like 'switch_on_shadow_evidence%' or constant_name like 'signal_eval_provenance%'` (run through `dt-sql`).

---

## 10. Plain-language summary

**What the audit turned up.** The gate's refusals are scattered across four places, not three: the biggest stream — over a thousand an hour on crypto — goes only to the screen log and is gone within days. The refusal that the scope expected to be busiest turned out to be almost silent now, because that check moved elsewhere months ago. The good news is that most of the plumbing already exists: one part of the system already tags its records with the attempt's id, so the job is to carry that same id everywhere, including onto the trade records, which today never carry it.

**The plan.** Give every refusal one durable record with that id, the numbers the gate used and the settings version; count every record that fails to save; then, within two weeks of each refusal, work out what would have happened at the prices actually available and freeze that answer. One old refusal log was deliberately kept by an earlier batch, so whether to retire it is put to Langston rather than assumed. The proof runs in full except the filled/never-filled accounting, which waits for ANALYST Claude's fill-stage work and is reported as incomplete until then.

---

## 11. Step-2 ruling (Langston, Discord `1579113376208912595`: PROCEED TO STEP 3, WITH CONDITIONS)

Ruled at ref `5f2720165`. Every condition is binding on Step 3 and is folded into the sections named.

| item | ruling | folded at |
|---|---|---|
| **R-1** | **APPROVED** — the outcome table plus capture ledger as one table family; copy-and-freeze inside the 15-day window, pending/expired at day 14; subject to C-5 and C-6 | §4, P-5, P-6 |
| **R-2** | **REMOVE the B1 text file under rule 18, on two conditions:** the `rtb_revalidate` archive row carries `final_score` and `reason` (everything the text line carries, `rtb:1612-1614`); and the durability leg — name the warm-export path for the new stage and confirm `signal_eval_archive` is in `data_archive_manifest` — else the record shrinks from years to 15 days. Langston's reader census matched mine; my legs were root's crontab and the unit bodies | P-2, P-3, F-7 |
| **R-3** | **CONFIRMED AS FILED.** Fix the wording: `opened_at` is when the register row opened, not when the observation opens | §7; `DEPLOY_WINDOWS.jsonl` `amend` row 2026-12-06T13:05Z |
| **R-4** | **APPROVED**, keyed on the expression `((gate_decision->>'signalId')) WHERE gate_decision ? 'signalId'`, on the partitioned parent | §3.3, P-2 |
| **C-1** | The volume figure was wrong: A0 is about 15-40k rows a day; state storage (about 7-36 MB a day plus index and outcome table, 15 days) and that the record is per cycle, not per independent block | §3.3 |
| **C-2** | N1 needs its positive control and the A0-before-SQE mechanism; the study denominator filters on `reason` | N1 |
| **C-3** | N8 measured a column that does not exist; split into structural absence and write-site gap; the join is two hops; `execution_attempt_audit` (492,434 rows, no retention) becomes load-bearing — SIM marks it; its retention goes to Kyle via PM | N8, §3.6, P-10 |
| **C-4** | Grade-name mismatch: `SPRINT_TO_LIVE_PLAN.md:480` (row 125) reads "Fill-bounded / Price-only / Unobservable" against KD-184 r4:215; correct the row-125 cell at Step 10 and tell NEW Claude | P-10 |
| **C-5** | `signal_id` NOT NULL in the outcome table; §3.6's "confirm at Step 3" discharged; an absent `signalId` refuses fail-closed, never a null row | §3.6, §4, P-4, P-6 |
| **C-6** | Define the ledger interval: one minute (a per-flush ledger would be about 69k rows a day) | §4, P-5 |
| **C-7** | F-3 is bigger: count both sides of a partial flush failure; mark the minute that lost the row, not the one that warned | §4, P-4 |
| **C-8** | The age is a RECEIPT age: field renamed `entry_ref_receipt_age_ms`; no Fill-bounded grade inherits unmeasured staleness; the venue discriminator is row 14a's | §4 |
| **C-9** | The quote-gap figure was a mean over a skewed tail (p50 9.3 s, p90 70.5 s, p99 561.6 s, max 2,523.8 s); the contract states an age ceiling, above it Data-blocked | §3.7, §4 |

**Alert `4c9ea889`** (governance, owner CC-A): flip the GEX row to open-retired at row 19's close, push, then resolve. Never ack.
