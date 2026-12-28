# B-TRADE-RECORD-JOINABILITY — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**change-class: architecture** (unchanged from scope r2) · **Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 114 · **owner:** CC-B · **reviewer:** Langston
**Scope:** `B_TRADE_RECORD_JOINABILITY_SCOPE.md` r2, cleared to Step 2 by Langston `1585391873806180580` with six conditions (C-1..C-6), folded in §1.
**Read at:** `origin/migration/aws-supabase` `ad2d11a38` (clean tree; every `path:line` below is at that ref).
**Offline (PM routing, 2026-12-23):** Steps 1 and 2 take no staging read. The three database reads this step owes are **pre-registered in §5 with their expected answers** and run at the first staging read PM permits, before Step 3 of the objective each one feeds.

---

## 0. PREVIOUSLY STATED → NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| Δ1 | (iv) repair lands at `ready_to_buy_service.ts:2607` | **`:2711`** `registerOpenShadowTrade({`, ATR argument **`:2724`** `atrAtOpen: num(meta.atr ?? meta.atrAtOpen),` | C-1: `:2607` is a rank-key comment. The caller passes an ATR whenever `meta` carries one, so the zero is upstream of that `??`. |
| Δ2 | stale comments: 3 (`exit-strategy-replay-service.ts:47-48`, `:56`, `:242`) | **10 citations on 8 lines across the two files**, every one resolved (§2.3) | C-2: the census instrument found six more. |
| Δ3 | `vts_TON_USD_morning_star_1779279209418` is "almost certainly" the open id | **It is the open-trade id** (`vts_open_trades.id`, form `vts_SYM_STRATEGY_ts`); `#617`'s **both** example labels are wrong | C-3: `PHASE_19_PLAN.md:583` measured 0 of 200 matching, `shadow_*` / `vts_SYM_STRATEGY_ts` vs 100 % `vts_SYM_ts`. The §5 query stays, as a confirm. |
| Δ4 | "164 defs in `shared/schema.ts`, Langston's count" | **162**, and the attribution is dropped | C-6: Langston enumerated 162. The load-bearing part stands: no `pgTable` for `exit_strategy_alternates`. |
| Δ5 | OBJ-1 migration on the `server/migrations/manual/B82_*` pattern | **a dated `drizzle/migrations/` file plus its rollback, both in git, plus a `MANIFEST.txt` entry** | The precedent that added a column to this same table is `drizzle/migrations/2026-06-01-f-now-calibration-state.sql` (with its rollback). B82 was an index-only manual file. |
| Δ6 | OBJ-1 adds an index | **No index** | Migrations run while the OLD app is still live (`dt-deploy.sh:530-542`: `db:migrate` before `pm2 restart`), so a plain `CREATE INDEX` would block the replay writer's inserts. The join a reader makes (alternates → parent) hits `vts_open_trades`' primary key; the reverse lookup has no consumer (`#617`). A nullable column with no default is a metadata-only change. |
| Δ7 | Row-104 ordering binds OBJ-1 because of "same tables" | **No shared table is altered.** Row 104 adds `vts_open_trades.filled_at` and a new table (`2026-12-23-b-excursion-record.sql:43`, `:45`); OBJ-1 alters only `exit_strategy_alternates`. What remains is **MANIFEST order** (OBJ-1's entry after row 104's, `MANIFEST.txt:287`) and **deploy order** (row 104 first). | The constraint was written before either migration existed. |
| Δ8 | OBJ-2: whether `pre_filter` and `sqe`/`admitted` rows of one evaluation share a key "is not established" | **Established: they share none.** One pair in one scan pass can have both, and nothing but symbol, mode, class and time links them. Separately, **the VTS `admitted` row carries no key to its trade** (proposed P4d) | §3, from the writer census and a claim-only fresh reader whose hit was re-derived at the ref |
| Δ9 | the 3,685 `realDiAtOpen`-NULL rows (no window) | **window and denominator unknown**; row 99a's 14-day read is crypto 0 of 610 and xStock 4,246 of 4,267 carrying it ⇒ 631 non-carrying | C-4. §5 query Q1 pins both before (iii)'s routing is final. |

---

## 1. LANGSTON'S SIX CONDITIONS (`1585391873806180580`)

- **C-1** → Δ1. The CC-C hand-off post quotes `:2711` / `:2724` with the line text, and goes out after this commit.
- **C-2** → §2.3: the instrument run and every hit resolved.
- **C-3** → Δ3, §5 Q3 (run as a confirm, expected answer stated first), and `#617`'s example labels corrected in the Step-10 annotation pass.
- **C-4** → Δ9, §5 Q1 (window plus class split plus denominator).
- **C-5** → OBJ-3 gains its third branch (§4 P6).
- **C-6** → Δ4.
- **Rider:** if this batch enters observation on a PROGRESS report, it also files a declared-`open` row in `GOVERNANCE_EXCEPTIONS.md`. §6 sets no observation window, so none is expected; the rule is carried to Step 10 in case Step 7 changes that.

---

## 2. OBJ-1 — THE ALTERNATES ROW AND ITS PARENT

### 2.1 Writer (code read)
- `persistExits` (`exit-strategy-replay-service.ts:273-319`) builds 12 rows per close and inserts each with `ON CONFLICT (trade_id, variant_id) DO NOTHING` (`:316`). Columns: `trade_id` (`ctx.tradeId`, `:279`), `trade_source`, the variant fields, `regime`, `strategy`, `metadata`, `exchange`, `asset_class`, `calibration_state` (`:303-315`).
- `ctx.vtsOpenTradeId` is resolved into `calibration_state` by `resolveCalibrationState` (`:250-267`, called at `:298`) and then dropped. That is `#617`'s mechanism, confirmed.
- **Code search** (`code-refs.mjs persistExits --file server/services/exit-strategy-replay-service.ts`, tree at `ad2d11a38`, clean): definition `:273`, one caller `:383` (inside `replayAndPersist`). `replayAndPersist`'s one production caller is `vts-service.ts:1168`.
- The open id is in hand at the caller: `vts-service.ts:1171-1174` threads `vtsOpenTradeId: tradeData.originalSignalId`, and `vts-runner.ts:4563` sets `originalSignalId: trade.id` (the open trade's id).

### 2.2 Readers (census)
`census.mjs --table exit_strategy_alternates` (ref `ad2d11a38 (working tree)`, clean): SQL readers are `exit-strategy-ablation-aggregator.ts:130`, `:143`, `:161`, all naming explicit columns (no `SELECT *` in the file), plus `scripts/b79-0f-collision-audit.sql:81` (a one-off audit script). `routes.ts:8974` serves the aggregator. **A new nullable column changes no reader's output.** Census "cannot see" lines, quoted: *"string-keyed access (obj[name], route strings, config keys, JSON)"*; *"import() with a computed path …"*; *"misses a table name built at runtime"*. No retention or lifecycle code names this table: `git grep -n exit_strategy_alternates origin/migration/aws-supabase` over `drizzle`, `server/services/data-archive` and the retention/lifecycle files returned one comment line (`2026-09-21-b-reach-baseline-adjust-geometry-baseline.sql:17`) beyond the creating migrations. A table name built at runtime stays a blind spot. The census does not state that it skips `scripts/`; that exclusion is written here.

### 2.3 Stale line citations — C-2's instrument
Instrument: `grep -n -o -E "[A-Za-z0-9_./-]*\.ts:[0-9]+(-[0-9]+)?|\(:[0-9]+(-[0-9]+)?\)"` over both files OBJ-1 opens. Every hit:

| file:line | cites | actual at `ad2d11a38` |
|---|---|---|
| `exit-strategy-replay-service.ts:38` | `(:264)` SQL INSERT, `(:294)` OHLC fetch | INSERT `:303`; OHLC `fetchOhlcForReplay` `:142` |
| `exit-strategy-replay-service.ts:48` | `(:816)` closed-id rebuild | `vts-service.ts:953` |
| `exit-strategy-replay-service.ts:55` | `(:264)`, `(:294)` (same pair) | `:303`, `:142` |
| `exit-strategy-replay-service.ts:56` | `vts-service.ts:967` "the sole caller" | `vts-service.ts:1168` (import `:1147`) |
| `exit-strategy-replay-service.ts:242` | `vts-service.ts:816` | `vts-service.ts:953` |
| `vts-service.ts:1000` | `export-csv.ts:230` fallback | `server/utils/export-csv.ts:216` (`trade.assetClass \|\| 'crypto_spot'`) |
| `vts-service.ts:1172` | `(:816)` | `:953` |
| `vts-service.ts:1173` | `vts-runner.ts:2448` | `vts-runner.ts:4563` (`originalSignalId: trade.id`); `:2448` is a `return null` |

Ten citations on eight lines (`:38` and `:55` carry two each). **The Step-3 diff fixes all of them.** `vts-service.ts:1000` sits in a comment describing an old defect. Its line number is still fixed, because a historical comment whose pointer is wrong sends the next reader to the wrong line.

### 2.4 Maps and ledger
- **System Impact Map / System Manual:** both are silent on whether an alternates row can be joined to its trade. That silence is a gap (§9 rule 1), and Step 10 records the key in both.
- **Ledger cross-references found by the history aid** (`history.mjs server/services/exit-strategy-replay-service.ts --ref origin/migration/aws-supabase`, at `ad2d11a38373`):
  - **`#617`:** the member itself; annotated in the scope commit.
  - **`#173` (`RUNNING_ISSUES.md:2397`):** the writer's fail-open `calibration_state` lookup. **The new column makes that failure visible for the first time:** a VTS row with `parent_open_trade_id` set and `calibration_state` NULL is a failed lookup, while both NULL is a paper row. Step 10 notes this on `#173`. The fail-open itself is not changed here.
  - **`#1251` (`:11821`):** the replay can score on a zero ATR when bars are partly missing. Different defect, not touched.
  - **`DELETED_COMPONENTS_LOG.md:1974`:** row 99 dropped `calibration_state` from the two paper tables and **left the `exit_strategy_alternates` column and its writer intentionally**. OBJ-1 is consistent with that.
  - Unattributed commits: `f131e0272` (F-NOW) and `dbdde1bfe` (B82), both read.

### 2.5 Window safety
The migration runs while the old code is live. Old code's insert names no `parent_open_trade_id`, so it lands NULL, which is valid. The new code names the column only after restart. The rollback drops the column; new code would then fail its insert. The rollback is therefore paired with a code rollback, as the F-NOW rollback is.

---

## 3. OBJ-2 — RE-MEASURED: THE STAGE SPLIT IS REAL, AND NO KEY JOINS IT

**Writers of `pre_filter` (tests excluded; `git grep -n "'pre_filter'"` and `git grep -n "capturePreFilterReject("` at the ref).** The only writer is `capturePreFilterReject` (`signal-eval-archiver.ts:463-488`). Its callers are the two crypto scanners only:
- `fx5-scanner.ts:1252` writes `pattern_imf`.
- `fx5-scanner.ts:1321-1323` writes `family_imf_lq/vn/di`, with `strategy` = the family.
- `market-scanner.ts:869`, `:876`, `:883` and `:1024-1048` write the quant and pattern global filters.
- Each call is gated to active mode.

The two writers that pass the stage as a variable are not `pre_filter` writers:
- `vts-runner.ts:6136` maps to `'sqe' | 'tcl' | 'strategy_internal'` (`:1005`).
- `ready_to_buy_service.ts:1659` writes `rtb-refresh` stages.

xStock writes no `pre_filter` row.

**One pair in one scan pass CAN have both kinds of row.** Three paths, each read at the ref:
1. **Per-family filter.** The family loop (`fx5-scanner.ts:1301-1326`) runs each family's LQ/VN/DI thresholds separately. A pair that fails one family writes a `family_imf_*` row and `continue`s *to the next family*. If it passes any family it joins the family union (`:1335-1345`), reaches the RTB/active filter pool, and is scored by the signal orchestrator (`sqe` row at `signal-orchestrator.ts:1471`, or `admitted` at `:2215`).
2. **Two separate global loops.** The quant main filter (`market-scanner.ts:774`) and the pattern filter (`:993`) both run over the same batch. A pair rejected by one can pass the other.
3. **`pattern_imf` failure** (`fx5-scanner.ts:1232-1254`) does not remove the pair from the quant family paths.

**Shared key today: none beyond symbol, mode, class and time.**
- `signal_eval_archive` columns (`signal-eval-archiver.ts:49-65`) carry no scan or evaluation id.
- `pre_filter` rows carry only `{label, …gateDetail}` (`:479-482`).
- Refusal rows carry `gate_decision.signalId` (the attempt id, born *after* the scanner); the paper `admitted` row gets the same key from row 106 (`signal-orchestrator.ts:2230-2234`, parked before Step 6).
- So the only possible join is on `captured_at` proximity. That is unsound for two reasons. First, the pool keeps an entry for 5 minutes and deliberately does not refresh a live entry (`active-filter-pool.ts:29`, `:307`, `:364-368`, "REB 2.2"). Second, the orchestrator reads the pool on its own cadence (`signal-orchestrator.ts:2360`). A scored row can therefore come from an earlier pass than the nearest `pre_filter` row.

**Provenance.** 2.4g-4 recorded the split in one line, *"probability at `pre_filter`, geometry at `sqe`/`admitted`"* (`PHASE_19_PLAN.md:583`; `B_GEOMETRY_REACH_BASELINE_SCOPE.md:73`, `:211`). The read above confirms the member. What it adds is *why*: a scored pair's own filter inputs are recorded only where some family or filter *rejected* it.

⇒ **OBJ-2 stands as scoped.** The plan (P4) is a **scan-pass id**, minted once per FX5 scan pass and carried on the following:
- **(a)** Every `pre_filter` row of that pass.
- **(b)** The pool entry the pass creates. It is stamped at insert only; the REB 2.2 no-refresh rule is untouched. The entry therefore names *the pass that admitted it*, which is the join an outcome reader needs.
- **(c)** The orchestrator's `sqe` and `admitted` rows for a pair taken from that entry.

`fx5-scanner.ts:30` imports `collectAdaptiveBatch` from the market scanner, so one FX5 pass already spans both scanners. **UNAUDITED until Step 3:** that the market scanner's global-filter captures run inside that call, and so can receive the id as an argument rather than through a module global.

**A second split, same class, found by this read (an amendment for Langston to rule on).** The VTS `admitted` row carries no key to the trade it opened:
- crypto: `gateDecision: { gate: 'admitted', accepted: true }` at `vts-runner.ts:3268-3271`, though `tradeId` is in scope at `:3183`;
- xStock: `eval-cycle.ts:1312-1320`, net-EV fields only.

A VTS trade's open id *is* its signal id (`vts_open_trades.id = originalSignalId`, the writer's own comment at `exit-strategy-replay-service.ts:45-46`). Writing it at `gate_decision.signalId`, the key the other stage rows use, joins the archived features and geometry to the VTS trade row. This is proposed as P4d. If Langston rules it outside OBJ-2, it goes to him as a placement proposal for Kyle's list, not a self-slotted row.

| lane | `pre_filter` rows | refusal rows | `admitted` row | trade |
|---|---|---|---|---|
| paper (active) | no scan id | `gate_decision.signalId` | `signalId` once row 106 deploys | `decisionSignalId` |
| RTB refresh | — | `signalId` + `rtbQueueId` (`ready_to_buy_service.ts:1660`) | — | — |
| VTS crypto | — | no signal born | **no key** | `vts_open_trades.id` |
| VTS xStock | — | no signal born | **no key** | `vts_open_trades.id` |

**UNAUDITED until Step 3:** whether the provenance sibling (`signal_eval_provenance.archive_id`) already reaches a VTS trade. It links archive row to provenance row, so it is not expected to.

`REVIEWER r1: claim-only` — question: *what other states are consistent with "pre_filter and sqe/admitted rows are never two records of one evaluation"?* Verdict: the reader returned the per-family loop, the two global loops and the 5-minute pool. Those were re-derived at the ref (`fx5-scanner.ts:1296-1348`, `market-scanner.ts:770-778` and `:988-996`, `active-filter-pool.ts:326-382`), with a control: the routing exclusion at `:1307-1311` was confirmed not to stop non-strong pairs reaching the other four families. Re-derived: yes. **What changed:** my r0 draft withdrew this member as "empty by construction". That withdrawal is struck, and OBJ-2 stands as scoped.

---

## 4. IMPLEMENTATION PLAN — every item points at its finding

| # | item | from |
|---|---|---|
| **P1** | **Migration** `drizzle/migrations/<date>-b-trade-record-joinability.sql` + `-rollback.sql`, both `git add -f`, MANIFEST entry after `2026-12-23-b-excursion-record.sql`: `BEGIN; ALTER TABLE exit_strategy_alternates ADD COLUMN IF NOT EXISTS parent_open_trade_id TEXT; COMMENT ON COLUMN … ; COMMIT;`. The comment states: the open trade's id (`vts_open_trades.id`); NULL for paper replays and for every row written before this column; never back-filled (`#617`). No index (Δ6). Rollback: `DROP COLUMN IF EXISTS`. | §2.1, §2.5, Δ5-Δ7 |
| **P2** | **Writer:** `persistExits` adds `parent_open_trade_id` = `ctx.vtsOpenTradeId ?? null` to the row and the INSERT column list (`:279`, `:303-315`). | §2.1, `#617` |
| **P3** | **Comment fixes:** the ten citations in §2.3, each replaced with the line that is true at the Step-3 ref. | §2.3, C-2 |
| **P4** | **OBJ-2, the scan-pass id.** **(a)** The FX5 scan pass mints one id at its start, passed by argument to every `capturePreFilterReject` call of that pass (`fx5-scanner.ts:1252`, `:1321-1323`; `market-scanner.ts:869-1048` via `collectAdaptiveBatch`, `fx5-scanner.ts:30`); `capturePreFilterReject` writes it at `gate_decision.scanPassId`. **(b)** `addSurvivors`/`addPatternSurvivors` stamp it on a NEW or re-added entry only (`active-filter-pool.ts:337-361`, `:371+`); the REB 2.2 skip branch (`:364-368`) is untouched. **(c)** The orchestrator copies the entry's id onto its `sqe` (`signal-orchestrator.ts:1471`) and `admitted` (`:2215`) rows. **(d) (amendment)** the VTS `admitted` rows write the open trade's id at `gate_decision.signalId` (`vts-runner.ts:3268`, `eval-cycle.ts:1312`). Field name `scanPassId` is the proposal; Langston may rename. | §3 |
| **P5** | **Tests (fail today, pass after):** (a) `persistExits` with a VTS context writes `parent_open_trade_id` = the open id; a paper context writes NULL. (b) One scan pass through the family loop where the pair fails family A and passes family B: the `family_imf_*` row and the pool entry carry the same `scanPassId`, and the orchestrator's row for that entry carries it too (scope OBJ-2 VERIFY). (c) The REB 2.2 skip branch leaves an existing entry's id unchanged. (d) The VTS crypto and xStock admitted calls carry `gate_decision.signalId` = the trade id. Existing mocks per file; no database. | P2, P4 |
| **P6** | **OBJ-3, three branches (C-5).** For (iii) at row 99a and (iv) at row 196a, the completion report records one of: **(a)** the owner's Step-7 result shows it fixed, quoted; **(b)** the owner's result shows it still broken ⇒ the member returns here (disposition 1); **(c)** the owner produced no gradable result by this batch's Step 11 (99a is parked behind the first staging release; 196a objective 7 is recorded UNGRADABLE in Langston's note while its plan row reads STEP 7, and CC-C owns reconciling that) ⇒ this batch closes with the member **explicitly carried**, named in the report's open-items list with its owner row and the event that grades it. It is never discharged by quoting a result that has not arrived. | C-5 |
| **P7** | **(iii) routing — SETTLED by §5a:** crypto → row 99a, xStock → row 103 P3 (`43135352f`, which removes the hard-coded null). Nothing folds back; P6's branches run per owner. | Δ9, §5a |
| **P8** | **(iv) hand-off post to CC-C** after this commit, one post: caller `:2711` and argument `:2724`, quoted; `atrProvenance` at `vts-runner.ts:1182` gives the split without a `> 0` threshold; key per sink `context->>'atrAtOpen'`; the 196a objective-7 status mismatch named once. | C-1, scope §2 (iv) |
| **P9** | **Step 10:** System Impact Map (exit-replay writer: new column, its parent link; signal-eval archiver: the VTS admitted `signalId`), System Manual exit-replay section (`:12916`) and the signal-eval archive's stage-key text (which stage rows carry which key, per lane — the §3 table), `#617` (labels per C-3, closure at Step 11), `#173` (the new visibility, §2.4), `SPRINT_TO_LIVE_PLAN` row 114. | §2.4, §3 |

**UNAUDITED:** §3's provenance-sibling question (confirmed at Step 3).

---

## 5. PRE-REGISTERED READS (run at the first PM-permitted staging read, via `dt-sql`, SQL on stdin, no backslash)

| # | read | expected answer, stated first | what each answer changes |
|---|---|---|---|
| **Q1** | `realDiAtOpen` stamped-but-NULL on `vts_open_trades`: count by `asset_class` × shadow flag, over **(a)** all rows and **(b)** the last 14 days, with the stamped-row denominator beside each | crypto carries a key whose value is NULL on every row; xStock carries a real value on ~99 % (row 99a's 4,246 / 4,267). The 3,685 is a crypto figure from an earlier window. | crypto-only ⇒ (iii) stays at 99a. Any xStock NULL population beyond 99a's 21 ⇒ P7a folds back here. |
| **Q2** | the live retention row for `vts_open_trades` in the lifecycle config (the key seeded at `2026-07-30-b-trade-record-retention-leg1-extend-gc-window.sql:73`) | `365` days (leg 1 live per plan row 1e) | Sizes what each day of waiting on row 104 costs; it does not change the plan. |
| **Q3** | `SELECT id FROM vts_open_trades WHERE id = 'vts_TON_USD_morning_star_1779279209418'` plus the same id against `exit_strategy_alternates.trade_id` (and `closed_trades.id` as the control) | present in `vts_open_trades` (or swept, if older than the window), never in alternates. The 09-12 sample (`PHASE_19_PLAN.md:583`) says alternates are 100 % `vts_SYM_ts`. | A different answer would mean `:953`'s template is not what built alternates' ids, and Step 3 stops. |

These are the only staging reads this step owes. None is needed to write the code in P1-P5. Q1 gates P7 only.

---

### 5a. RESULTS — run 2026-12-23 ~20:55Z through `dt-sql --csv`, one at a time, under PM's permission (`20:34Z` message)

- **Q3 — MATCHED.** `vts_TON_USD_morning_star_1779279209418`: 1 row in `vts_open_trades`, 0 in `exit_strategy_alternates.trade_id`. `vts_TEVA_USD_1785362036026`: 12 rows in alternates (one per variant), 0 in `vts_open_trades`. Alternates whose `trade_id` matches `^vts_[A-Z0-9]+_[A-Z0-9]+_[0-9]+$`: 439,788 of 440,136. So the `vts-service.ts:953` template built them, and #617's two labels are swapped exactly as C-3 said.
- **Q2 — MATCHED.** `module_constants` `data_lifecycle` / `vts_open_trades.closed_gc_retention_days` = `365` (`*`), set 2026-07-29 23:58Z by `b-trade-record-retention-leg1`. (The first attempt named non-existent columns and was refused by the database; no login failure, `dt-sql --status` OK.)
- **Q1 — EXPECTATION FAILED, and the cause is read from the code.** `vts_open_trades.context`, all rows as of 2026-12-23 ~20:56Z (the table accrues; Langston's later whole-table read found 36,363 key-present, still 0 numeric), by window × class × shadow (`opened_at`):

| window | class | shadow | rows | key present | key null | key a number |
|---|---|---|---|---|---|---|
| last 14 d | crypto | no | 679 | 679 | 679 | 0 |
| last 14 d | crypto | yes | 3,307 | 0 | 0 | 0 |
| last 14 d | xStock | no | 3,554 | 3,554 | 3,554 | 0 |
| last 14 d | xStock | yes | 4,074 | 0 | 0 | 0 |
| older | crypto | no | 13,914 | 9,293 | 9,293 | 0 |
| older | crypto | yes | 190,737 | 0 | 0 | 0 |
| older | xStock | no | 27,368 | 22,833 | 22,833 | 0 |
| older | xStock | yes | 61,917 | 0 | 0 | 0 |

  **No row in the table carries a number.** The instrument sees the key (positive control: 35,038 rows with it present), so the zero is the writer, not the read. The serving checkout is `bf656884c` (staging reflog, newest reset 2026-12-07). At that commit:
  - xStock writes `realDiAtOpen: null` hard-coded (`eval-cycle.ts:1229` at `bf656884c`, under the comment *"xStock has NO real-DI source today"*);
  - crypto writes `propagatedDi ?? null` (`vts-runner.ts:2652` at `bf656884c`).
  
  The repairs are both built and both parked before Step 6:
  - **xStock** — row 103 `B-OUTCOME-CORPUS-CAPTURE` P3 (A14), `43135352f`, which replaced the hard-coded null with `laneRealDi`;
  - **crypto** — row 99a `B-VTS-CRYPTO-DI-CARRY`.
  
  Shadow rows never carry the key. Exit archive cross-check, last 14 days of `exit_decision_archive` `source LIKE 'vts%'`: 0 of 574 crypto and 0 of 2,090 xStock snapshots contain the text `realDiAtOpen`, because the exit carry is also row 103 (P4a). ⇒ **The "3,685" is the crypto non-shadow population of some earlier window.** It sits within the 9,293 + 679 crypto rows above, since every non-shadow row with the key is null. My expected answer, built on C-4's row-99a figure for xStock (4,246 of 4,267), could not have come from this field at the serving commit. That figure belongs to a different object, which is not chased here.
  
  ⇒ **Routing, not as pre-registered:** P7's rule said a non-crypto NULL population folds back here. It does not, because its writer is already repaired in row 103. **(iii) now has two homes with one owner (CC-B): crypto → row 99a, xStock → row 103 P3.** P6's three branches apply to each, so this batch quotes both Step-7 results. A failed expectation is recorded as failed, with the routing change stated, not re-labelled as a match.

## 6. KD-207 r4, OBSERVATION, STEP 6, EDGE-FINDING METHOD

- **KD-207 r4: OUTCOME-NEUTRAL.** Streams: `exit_strategy_alternates` (new column; the aggregator reads explicit columns, §2.2, so its output is unchanged); `signal_eval_archive` `pre_filter`, `sqe` and `admitted` rows (new keys inside `gate_decision`; no calibration reader reads them); and the in-memory active filter pool entry (a new field read only by the orchestrator's archive write). Cells: none. No trading decision, gate, ranking or pool membership reads any of these keys, and the pool's TTL and dedup behaviour are unchanged.
- **No observation window, no `DEPLOY_WINDOWS.jsonl` row.** The Step-7 reads need at least one VTS close after deploy in each lane where it applies. Crypto VTS closes around the clock; xStock VTS closes only inside the xStock week (24/5, holidays paused). A later deploy cannot spoil the read, because any row written by the new code counts. So no window needs guarding, and no progress report is expected.
- **Step 6:** a normal `dt-deploy`, after row 104 (MANIFEST and deploy order, Δ7) and inside whatever order PM sets behind the first staging release.
- **Edge-finding method:** not loaded; no threshold, gate or score changes.

---

## 7. AUDIT AIDS RUN (KD-118)

- **Code search:** `node scripts/crew-tooling/code-refs.mjs persistExits --file server/services/exit-strategy-replay-service.ts`. The tree was at `ad2d11a38373dba359069308a3abc9866e2d1ed2` (`git rev-parse HEAD`, clean). Hits: `:273` (definition), `:383` (call). Both were followed (§2.1).
- **Census:** `node scripts/crew-tooling/census.mjs --table exit_strategy_alternates`, ref as printed `ad2d11a38 (working tree)`. 13 lines; every SQL line was followed (§2.2), and the comment lines were judged not relevant (they are documentation). "Cannot see" lines quoted in §2.2.
- **History:** `node scripts/crew-tooling/history.mjs server/services/exit-strategy-replay-service.ts --ref origin/migration/aws-supabase` printed *"8 commits, 6 attributed to 6 batches, 2 unattributed"*; ledger rows followed in §2.4. Its "not covered" line, quoted: *"batch-ids only in commit bodies; issues citing the component by prose name, not file name …"*.
- **Code search, P4:** `code-refs.mjs capturePreFilterReject --file server/services/data-archive/signal-eval-archiver.ts`, tree `44a99ff56afd81917582d3b6bf9cfde89de81587` (`git rev-parse HEAD`; one uncommitted plan-file edit, no code): definition `:463`; callers `fx5-scanner.ts:1252`, `:1321-1323`, `market-scanner.ts:869`, `:876`, `:883`, `:1024`, `:1032`, `:1040`, `:1048` (every one is a P4(a) site); imports `fx5-scanner.ts:38`, `market-scanner.ts:16`; tests `p19-b5a-reject-capture.test.ts` (five call sites; P4 keeps them passing by making the id optional at the type and required at every production call). `code-refs.mjs addSurvivors --file server/services/active-filter-pool.ts` returned no references: it is a class method, and the symbol mode takes top-level declarations only. Its callers are found at Step 3 by text search and read.
- **Census, P4:** `census.mjs --path server/services/active-filter-pool.ts` printed `CENSUS active-filter-pool at 44a99ff56 + uncommitted changes (working tree)`, 1 entry point reached. The cannot-see lines are the same as §2.2.
- **History, P4 files** (`--ref origin/migration/aws-supabase`, at `44a99ff56afd`): `signal-eval-archiver.ts` 18 commits / 4 ledger rows (`#582` final_score readers, `#1063` enum drift, `#1097` = row 107a, `#1275` = row 99b; none is about a scanner-to-score key). `active-filter-pool.ts` 23 / 6, `fx5-scanner.ts` 127 / 14, `market-scanner.ts` 92 / 22. Their ledger rows were filtered for archive, pre_filter, signal_eval, signalId, join and stage terms: one hit, `#504` (regime on the maker_taker evidence sink), not relevant. `signal-orchestrator.ts` 226 / 51, `vts-runner.ts` 328 / 59, `eval-cycle.ts` 79 / 30: their P4 edits add one key to an existing archive literal, so their ledger rows were not read one by one — declared here, not skipped silently.
- **Blind-spot lines:**
  - *two value lists agreeing:* N/A, no enum or list is changed.
  - *literal copies of a list:* the INSERT column list and the row object in `persistExits` are two copies of one list; P2 edits both, and P5(a) checks the stored value.
  - *properties and fields:* `gate_decision.scanPassId` / `.signalId` are JSON keys and the pool field is a property; `addSurvivors` is a method the symbol search cannot see. The aids cannot see it, so the sites were found by `git grep` and read (§3 table).
  - *sibling producers of one label:* the `admitted` stage has three VTS/paper producers (`signal-orchestrator.ts:2215`, `vts-runner.ts:3194`, `eval-cycle.ts:1311`) and one engine producer (`active-execution-engine.ts:9000`, read: the paper fill record, outside OBJ-2). All four are named.
  - *what a site means:* a `pre_filter` row means one family or filter rejected the pair, NOT that the pair was never scored. My r0 read took the function's own comment (`:449-451`, *"a pre_filter pair was never scored"*) for the pair-level meaning, and the fresh reader caught it (§3).
  - *error paths:* `persistExits` is fire-and-forget under `replayAndPersist`; a failed insert logs and loses that close's rows, unchanged.
  - *a library's own behaviour:* N/A.
  - *files outside the TypeScript programs (`scripts/`):* `scripts/b79-0f-collision-audit.sql` was found by text search; it is a one-off and its column list is untouched.

## 8. REVIEWER RECORD

`REVIEWER r1: claim-only · "what other states are consistent with pre_filter and sqe/admitted never being two records of one evaluation" · HIT (per-family loop, two global loops, 5-minute pool) · re-derived y` — recorded in full at §3, and it reversed the r0 withdrawal. **NOT RE-READ** by a fresh reader: §2.3's citation table, P4(d), and the Δ6 no-index reasoning.

### 8a. STEP 2 RULING — PROCEED (Langston `1585400963236364460`, graded at `e431b5b5af`)

PROCEED on P1-P3, P5-P9 and P4(a-c). OBJ-2 re-derived by him at the ref. OBJ-1 Δ5-Δ7 approved (OBJ-1's MANIFEST entry is `:288`). **P4(d) splits: crypto ships, xStock sent back.** Carried into Step 3 as written:

| # | condition | how Step 3 meets it |
|---|---|---|
| **P4(d) xStock** | At `eval-cycle.ts:1308-1390` the archive write runs before `registerOpenVtsTrade` at `:1393`; `xOpenTrade` (`:1218-1240`) sets no `id`, so the id is minted inside the registrar (`vts-runner.ts:5243`), which can refuse and return null (`:5248-5254`, `:5260`). Both repairs are design decisions: (a) move the write below `:1393` and lose the admitted row on a refused open, or (b) mint the id in `eval-cycle` and pass `input.id`, leaving a dangling key on a refusal. | **Crypto only in Step 3** (`vts-runner.ts:3268-3271`, `tradeId` from `:2407`, in scope at `:3183`). The xStock leg gets its own read naming (a) or (b) and the reader convention for an unmatched id: folded here if cheap, otherwise carried named in the completion report's open items. Step 3 does not pick it blind. |
| **C-7** | §2.4's `#173` line names one cause. `parent_open_trade_id` set with `calibration_state` NULL has three: the parent's own value is NULL, the parent row was swept (Q2: 365 days), or the lookup threw (`exit-strategy-replay-service.ts:261-263`). It narrows the row to "not a paper replay"; it does not identify a failed lookup. | §2.4's line is corrected before Step 10 writes it into `#173` and the System Manual. |
| **C-8** | `signal-eval-archiver.ts:449-451` ("a pre_filter pair was never scored") reads as a claim about the pair; it is a claim about the row's score columns. | Reworded in the same hunk as P4(a). |
| **C-9** | OBJ-2 had no post-deploy evidence leg. `pre_filter` capture is gated by `isEngineActive` at every call site and by `b70_signal_eval_pre_filter_capture` (`archive-config.ts:85`, dropped at `signal-eval-archiver.ts:496`). | **Step-7 read added, pre-registered here:** quote `pre_filter=` from the boot line (`data-archive-bootstrap.ts:84`) at the deploy, then show ≥1 production pass where a `family_imf_*` row and an `sqe`/`admitted` row carry the same `scanPassId`. **A zero means one of three things, distinguished in this order:** the knob is off (boot line), no family reject occurred in the window (count of `family_imf_*` rows with a `scanPassId`), or the join genuinely fails (family rows exist and none shares a pass id with an `sqe`/`admitted` row). Only the third is a failure of this batch. |
| **C-10** | B63 exclusive routing (`fx5-scanner.ts:1305-1311`) sends a pair with `dbsScore >= B63_STRONG_DBS_THRESHOLD` to `strong_trend` only, before `evaluated++`, so path 1 cannot occur for it. | P5(b)'s fixture sets `dbsScore` below the threshold, and the test asserts the pair reached the second family. |

His RULED-ON-REPORTED-FACT list (§2.3's ten citations, §2.2's reader census, the schema count) is re-derived at the Step-3 ref by P3.

### 8b. ADDENDUM RULING (Langston `1585402580492877936`) — ACCEPTED; one fold, the retention bound

He re-derived Q1-Q3 whole-table with a control (`netEvAtOpen` non-null on all key-present rows) and confirmed nothing folds back. Three corrections applied above: the `:953` citation names `vts-service.ts`; the 35,038 figure is timestamped; "two owners" is two homes with one owner.

**The fold he asked for (§13 disposition 1): which retention bounds OBJ-1's join.** His hypothesis was that the 90-day key `ablation_framework|*|b67_0_alternates_retention_days` should be bounding `exit_strategy_alternates` and is not. **Read at the sweeper, it governs a different table:** `server/scripts/replay-ablation.ts:330` reads it and `:345` deletes from `regimeFactorAlternates`, which is `regime_factor_alternates` (`shared/schema.ts:684`). **`exit_strategy_alternates` has no retention at all.** At `origin/migration/aws-supabase`, no file under `server/` or `scripts/` deletes from it. The only deletion anywhere is the one-time `DELETE FROM exit_strategy_alternates` in `2026-04-30-b67-b73-ablation-fixes.sql:41`. `STORAGE_POLICY.md` does not name the table.
⇒ **The asymmetry runs the other way: the child is kept forever and the parent for 365 days after it closes** (Q2). The joinable window is the parent's 365-day cleanup window. From the day a parent is swept, its alternates keep a `parent_open_trade_id` that resolves to nothing: C-7's cause (b), by construction. The oldest alternates (2026-05-01) reach that point around 2027-05-01 at the earliest.
**Where it lands:** OBJ-1's verification and the System Manual line state the bound. A reader treats an unresolvable `parent_open_trade_id` older than the parent's retention as swept, not broken. **Step 10's `STORAGE_POLICY` row records the table's missing retention as a governance gap.** Choosing a retention for it is a new decision, so it goes to Kyle's list as a proposal through PM and is not decided here.

## 9. PLAIN-LANGUAGE SUMMARY

Two kinds of records can't be matched to the trades or decisions they belong to. The first is the "what if we had exited differently" rows. The fix is to save the open trade's id on each row; it was always available and simply thrown away. The second is the signal archive. A coin can fail one filter family's check and still pass another and get scored in the same pass, and nothing links its "filtered out" record to its "scored" record. The fix gives every scanner pass an id and carries it onto both. Reading the code also showed that the VTS's "admitted" record has no link to the trade it opened. Langston approved that fix for crypto; the xStock half needs a design choice first, because the xStock trade's id does not exist yet when the record is written. None of this changes a trading decision. The three database checks ran: two matched, and the third showed that no VTS trade carries the real DI value yet, because both fixes for that are built and waiting to deploy (§5a).
