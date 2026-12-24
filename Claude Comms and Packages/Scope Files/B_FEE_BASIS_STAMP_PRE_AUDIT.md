# B-FEE-BASIS-STAMP — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**change-class: non_architecture** (unchanged from scope r1)

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 107a · `MASTER_PLAN.md` item 7 · **issue:** `#1097` · **owner:** CC-C (moved from CC-B by PM, 2026-12-24) · **reviewer:** Langston · **scope:** `Scope Files/B_FEE_BASIS_STAMP_SCOPE.md` r1 (`6f351014e`), Langston PROCEED with seven conditions (`1585397216850477277`).
**PM instruction (2026-12-24 00:25Z):** Step 2 offline. No staging or database read, no build. Step 3 waits until PM places it. C-7: write the window proposal here; do **not** add a `DEPLOY_WINDOWS.jsonl` row yet (PM's instruction, stated to Langston in the dispatch).
**Read at:** `origin/migration/aws-supabase` = `d2527e55c`. Code under `server/`, `shared/`, `drizzle/`, `client/` is byte-identical to the aids ref `c2b4481fb` except three `server/scripts/w20c/` + test files from `74009aed4` (row 107's replay), none of which this batch reads or changes. Every `path:line` below is at `d2527e55c`.

**Step-2 ruling (Langston, `1585471291828342804`, re-read at `4cf4008cf`): PROCEED to Step 3 when PM places it, with conditions D-1 and D-2.** Six of seven conditions discharged; C-7 deferred, its shape ruled (now §6 C-7). §0 row 2 confirmed at the write site and logged as his retraction (LEDGER 234 → 235). D-1 folded into §10 (OBJ-4 criterion split); D-2 folded into C-7 and P-9. Citation corrections applied (`:15-19`, `:67-73`).

---

## 0. PREVIOUSLY STATED vs NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Scope read at `fbe7fcb30`. | Pinned to `d2527e55c`. | Langston C-3; row 152's P-6 appended three columns since. |
| 2 | Langston: the eviction stamp goes on "this same table" (`switch_on_shadow_evidence`), site B1. | **Site B1 writes `signal_eval_archive`**, into the `gate_decision` jsonb, through `captureArchivedRefusal` → `archiveSignalEval` (`refusal-capture.ts`, the `gateDecision: { ...(input.gateDetail ?? {}), signalId, refusal_site, … }` block). Only site C1 writes `switch_on_shadow_evidence` (`refusal-capture.ts:68` `EVIDENCE_TABLE`, `:118`). | Read at the write site. So C-6 needs **no migration**: the three rates are three more jsonb keys on the B1 row. | `NOT RE-READ` (mechanism claim; read by me at the write site, not routed to a fresh reader).
| 3 | Scope names `server/services/ready_to_buy_service.ts`. | The file is `server/core/rtb/ready_to_buy_service.ts`. | Path at the ref. |
| 4 | Scope OBJ-1 names the result type "`MakerTakerDecisionResult`". | Correct (`maker-taker-decision.ts:167`); the file is `server/core/math/maker-taker-decision.ts`. | Path stated for the record, no change. |
| 5 | Scope: "six production `decideMakerTaker` sites". | Six production call sites, confirmed by code search: eval-cycle, RTB refresh re-decide (`ready_to_buy_service.ts:909`), `computeFillEconomics` (`fill-economics.ts:133`), `repriceAtAsk` (`fill-economics.ts:247`), orchestrator birth (`signal-orchestrator.ts:1233`), VTS runner. | Unchanged; the echo is added once, inside `decideMakerTaker`, so all six inherit it. |

---

## 1. SOURCES READ (the six)

| # | source | read? |
|---|---|---|
| 1 | **Code at the ref** | Yes: `maker-taker-decision.ts`, `fill-economics.ts`, `switch-on-evidence-sink.ts`, `refusal-capture.ts`, `ready_to_buy_service.ts` (re-decide `:899-947`, policy-refusal delete `:1183-1189`, B1 `:1370-1395`), `signal-orchestrator.ts` (`:958`, `:1233`, `:1330-1352`), `active-execution-engine.ts` (`:2903-2968`, `:8237-8498`, `:8996-9006`), `calibration-epoch.ts:60-72`, `run-mode-controller.ts:34-36`. |
| 2 | **Runtime logs + database** | **Not read — PM's offline instruction.** Every runtime claim below is labelled. OBJ-4 is where runtime evidence enters. |
| 3 | **System Impact Map** | Component 17 (`:2415`, the evidence sink), C1 row (`:2500`), and the B70/B75 partition and retention rows. §3 below. |
| 4 | **System Manual** | Fee section `:504-536` (xStock fee contract, `#1010`), the duplicated B-4.5 block `:538` / `:953`, maker/taker decision `:550`, retention `:12536`. §4 below. |
| 5 | **Batch reports + ledger** | `RUNNING_ISSUES` `#1097` (`:10632`), `#1010`, `#503`/`#504` (`:387-388`), `#1006` (`:8182`); `DELETED_COMPONENTS_LOG:328`; row 152 completion record (closed 2026-12-07, 5(c) held on `#1265`); B-ENTRY-GATE and B-EVIDENCE-SINK documents. No ledger row records the missing fee stamp as a decision (it is `#1097`'s own subject). |
| 6 | **`bridge/canonical/`** | Consulted for the maker/taker decision and the evidence sink: **no coverage** of either (both are 2026-07 builds, after the governance change). The provenance read is the git record (§5). |

---

## 2. KD-207 r4 DECLARATION

**`outcome-neutral`.** The batch adds three fee-rate fields to a pure function's result, three NULL columns to one evidence table, and three keys to existing jsonb records. No decision, gate, threshold, score or route reads any of them.
**Streams named:** the maker/taker evidence rows (`switch_on_shadow_evidence`, `proof_type='maker_taker'`); the fill-economics records carried in `signal_eval_archive.gate_decision` (entry-fill refused, admitted, geometry and level refusals) and the friction-coverage shadow row; the B1 refusal rows (`signal_eval_archive`, `refusal_site='B1'`). **Cells:** none — no `calibration_epoch` row moves, so no `calibration_epoch_boundaries` row is written.

---

## 3. SYSTEM IMPACT MAP ANALYSIS

**Component 17, the switch-on evidence sink (`:2415`).**
- **Upstream:** one producer per proof. `maker_taker` has exactly one caller of `emitMakerTaker`, the orchestrator birth at `signal-orchestrator.ts:1341` (code search: 5 uses, 3 files — the declaration, the import `:236`, the call `:1341`, and two test uses). `ev_reject` rows come from site C1 only. `NOT RE-READ` (absence claim: one `maker_taker` producer; resting on the code-search count).
- **Downstream readers of the table** (census `--table`, raw SQL, plus the hand reads below): `refusal-outcome-resolver.ts:377` (`readShadowEvRejects`, selects named columns, filters `proof_type='ev_reject'`); `scripts/analysis/b_xstock_fee_contract_deploy_baselines.sql` (hand-run, named columns); `b70-create-monthly-partitions.ts:40` (partition maker); `b75-retention-sweep.ts:219,228` (retention by `captured_at`); the B75 cold rotator writes each partition as JSONL.gz using the registered `COLUMNS` (`b75-cold-rotator.ts:232,248`). **None selects `*` into a fixed shape**, so appended NULL columns are inert to every reader. Cold files written after the deploy carry three more keys; files written before do not. That is the ordinary append behaviour and is stated in the SIM update. `NOT RE-READ` (absence claim: no reader selects into a fixed shape).
- **Shared state:** the archive batch writer's per-table registration (`registerArchiveTable(TABLE, COLUMNS, …)`). **The `COLUMNS` array order must equal the migration's `ADD COLUMN` order** — a literal list compared by hand (§8 line 2).
- **Background execution:** the batch writer's flush timer; B70 monthly partition creation; B75 retention and cold rotation. None changes.
- **Blast radius:** one table (three columns), one emit site, one pure function's result shape. The orchestrator birth path is protected by Flag-A isolation (`switch-on-evidence-sink.ts:8-12`): the emit is fire-and-forget inside try/catch.

**Signal-eval archive (`signal_eval_archive`).** Gains jsonb keys only (fill records + B1). Its readers read named keys. The refusal-outcome resolver reads B1 rows' `net_ev*` keys and stage; it ignores unknown keys. No migration.

**The RTB refresh (`ready_to_buy_service.ts`).** Read for C-6. It has **two economic eviction points**, not one (§6, finding F-1).

**SIM gap flagged:** the SIM component 17 row lists the sink's columns up to row 152's P-6 only by reference; the row-152 header paragraph in the code (`switch-on-evidence-sink.ts:15-19`) says the two columns are "filled only by the EV_REJECT proof … site C1", which this batch makes false (Langston C-4). Both get content updates (plan P-7).

---

## 4. SYSTEM MANUAL ANALYSIS

- **The decision (`:550`)** already states the maker advantage is `(feeRateTaker − feeRateMaker)` single-sourced from `getFrictionForAssetClass`, and the taker leg uses `costs.fee`. **Silence:** nothing says those are three distinct numbers, that `costs.fee` is the per-symbol taker rate (class rate plus any per-pair override; the xStock override map is empty today, `xstock_spot/friction.ts perPairOverrides: {}`), or that none of the three was recorded. **This silence is `#1097`.** Plan P-8 adds the three-numbers line, and states (Langston Q1) that `calibration_epoch` **bounds** the fee schedule in force and is **not** fee-specific, so no reader joins on it as proof of a fee.
- **The fee section (`:504-536`)** records the `#1010` xStock contract (taker `0.0010`, maker `-0.0002`, the boot rail `[-0.001, 0.05]`).
- **Contradiction flagged (folded, §9.4 disposition 1):** the B-4.5 supersession block at `:538` is **duplicated verbatim at `:953`** and still asserts the old `(0, 0.05]` boot rail and a `1.82%` xStock round trip, both superseded by `:504-536`. The batch edits this exact section, and the three-numbers line placed beside text asserting the old rail would contradict itself. Plan P-8 marks both copies superseded in place (pointer to `:504`), deleting nothing.
- **Retention (`:12536`):** 90 days hot, unchanged.

---

## 5. PROVENANCE AND TIER TABLE

History aid at `cc7be609e` (origin at the time of the run); introducing commits quoted from `git log --reverse`.

| component | tier | introduced | intent (quoted or summarised from the introducing commit / header) | this batch | disposition |
|---|---|---|---|---|---|
| `decideMakerTaker` + `MakerTakerDecisionResult` (`maker-taker-decision.ts:279`, `:167`) | **1** (result gains fields) | P19-B7.2, 2026-07-01; 6 commits, 4 batches (`#503`, `#504`, `#1006`) | pure maker-vs-taker entry decision; both legs through one kernel, only `totalFriction` differs; the fee delta single-sourced (header `:144-150`) | echo the three fee numbers it consumed | (2) relevant, needs updating to today's intent (the learning record needs the inputs) |
| `computeFillEconomics` + `FillEconomics` (`fill-economics.ts:128`, interface above it) — **C-5** | **1** | `40cbbe742`, 2026-11-05: *"B-ENTRY-GATE Step-3 (inc A, P4): the economic test at the price actually paid (Reply A), both arms…"*; 8 commits, B-ENTRY-GATE + B-PRICE-SIDE-BY-JOB | the open is decided at the price paid; it runs `decideMakerTaker` itself (`:133`) and the taker leg at the walked fill with `i.costs.fee` | `FillEconomics` gains the echo, copied from its own `decideMakerTaker` result | (2) |
| `repriceAtAsk` + `RepriceAtAsk` (`fill-economics.ts:242`) | **1** (C-6) | B-ENTRY-GATE increment B | every priced refresh asks the open's question at today's ask; runs `decideMakerTaker` (`:247`) | `RepriceAtAsk` gains the echo from its `d` | (2) |
| `_fillEconRecord` (`active-execution-engine.ts:2903`) — **C-5** | **1** | `40cbbe742` (same commit) | the fill-economics fields that travel on every evaluated fill row and the friction-coverage shadow row (`:2930`) | gains the three rates from `fe` | (2) |
| `emitMakerTaker` + `COLUMNS` (`switch-on-evidence-sink.ts:127`, `:26-38`) | **1** | `861ad2cc6`, 2026-07-14, B-EVIDENCE-SINK: durable capture of the three switch-on proofs, isolation per Flag A (header `:1-13`); 5 commits | Phase-25 pFill-calibration substrate | three columns appended; `signal_id` + `calibration_epoch` filled on `maker_taker` | (2) |
| `captureArchivedRefusal` site B1 (`ready_to_buy_service.ts:1379`) | **1** (C-6) | row 152 P-2, B-NETEV-REFUSAL-INSTRUMENT | the RTB revalidation refusal's durable row, keyed by `signalId`, net-EV by the precedence the SQE used (`:1374-1376`) | `gateDetail` carries the three rates by the same precedence | (2) |
| `getCalibrationEpoch` (`calibration-epoch.ts:60`) | 2 (read) | ITEM-4 step 2 | fail-hard by design (`:67-73`) | read through a fail-soft wrapper (C-1) | (1) |
| `tradingModeToRunMode` (`run-mode-controller.ts:34`) | 2 (read) | ITEM-4 step 2: *"the ONE place the 2-mode TradingMode vocabulary maps onto the 3-mode RunMode vocabulary"* | — | used for the epoch source (C-2) | (1) |
| the RTB policy-refusal eviction (`ready_to_buy_service.ts:946`, `:1183-1189`) | 2 (read for C-6) | `40b438847`, 2026-10-15, B-CLASS-LEG-FILL-MODE | refresh re-decide refuses a plan the class policy no longer admits | **not changed** — finding F-1 | see F-1 |

---

## 6. THE CONDITIONS, DISCHARGED

**C-1 — fail-soft epoch.** `getCalibrationEpoch` throws when no valid row exists (`calibration-epoch.ts:67-73`, "No fallback (fail-hard by design)"). At the birth emit and at the fill record the epoch is read through a wrapper of the `epochFor` shape (`refusal-capture.ts:281-288`: try → value; catch → `null` and a counter). **`null` = could not resolve; `0` stays reserved for "unstamped"** (`calibration-epoch.ts:64-66`). Plan P-4 exports one wrapper from `calibration-epoch.ts` (`getCalibrationEpochOrNull(source, assetClass, onUnavailable)`) and uses it at the new sites, rather than a second private copy; `refusal-capture.ts` keeps its own counter-carrying `epochFor` unchanged (moving it is not this batch's work). **Proof:** unit test, epoch module empty ⇒ the `maker_taker` row is still enqueued with `calibration_epoch = null` and the decision is unchanged; mutation control: a raw `getCalibrationEpoch` call at the site makes that test throw. `NOT RE-READ` (the fail-hard behaviour; also pinned by `b-epoch-parity-fence-resolver.test.ts:70,:81,:86,:91`).

**C-2 — the epoch's source.** `getCalibrationEpoch` takes a `LearningSource` (`'vts' | 'paper_sim' | 'live'`); the orchestrator holds `'paper' | 'live'`. The source is `tradingModeToRunMode(mode)` (`run-mode-controller.ts:34-36`), the mapper B1 already uses (`ready_to_buy_service.ts:1382`). The row's `mode` column keeps writing `'paper' | 'live'` as it does today — only the epoch lookup is mapped. **Proof:** unit test, paper mode ⇒ the epoch read is for `paper_sim`.

**C-3 — column order and deploy order.** At the ref `COLUMNS` ends `'signal_id', 'calibration_epoch', 'entry_price', 'stop_price', 'target_price'` (`switch-on-evidence-sink.ts:34-37`). The three new columns go **after `target_price`**, in this order: `fee_rate_taker_leg`, `fee_rate_taker`, `fee_rate_maker`, all `double precision NULL`, added on the partitioned parent (`PARTITION BY RANGE (captured_at)`, `2026-07-14-b-evidence-sink.sql:47`) so every partition inherits them. **Row 152 state:** closed 2026-12-07 at Step 11, item 5(c) held on `#1265`; its P-6 columns (`2b4fbea57`, migration `2026-12-06-b-netev-refusal-outcome.sql`) are on the branch and, per the last serving read cited in row 112 (`43135352f`, serving `bf656884c`), **not yet on staging** — not re-read (offline). So the deploy order is: row 152's migration first (it rides the first release with everything else on the branch), then this batch's. `dt-deploy` runs `db:migrate` in MANIFEST order, so registering this migration after row 152's in `drizzle/migrations/MANIFEST.txt` enforces it. `NOT RE-READ` (the deploy-order claim; the serving state is a cited earlier read, not re-read).

**C-4 — the sink header.** `switch-on-evidence-sink.ts:15-19` says `signal_id` and `calibration_epoch` are "filled only by the EV_REJECT proof … (site C1)". After this batch the `maker_taker` proof fills both. Plan P-7 rewrites that paragraph and adds one for the three fee columns.

**C-5 — tier rows.** §5: `computeFillEconomics` / `FillEconomics`, `repriceAtAsk` / `RepriceAtAsk`, `_fillEconRecord`, each with its introducing commit, intent and disposition.

**C-6 — the eviction stamp.** Langston: the at-ask re-price can evict, no fill supersedes an eviction, and that is where a wrong fee acts terminally. The carrier is site B1 (`ready_to_buy_service.ts:1379-1395`) — **in `signal_eval_archive.gate_decision`, not `switch_on_shadow_evidence`** (§0 row 2). The B1 row already takes its net-EV fields by one precedence: the at-ask re-price `_rpx` when it ran, else this tick's re-decide `_acq.refreshedMT`, else the stored snapshot (`:1374-1376`, `:1391-1393`). The three rates follow **the same precedence**: from `_rpx` (which gains the echo from its own `decideMakerTaker`, `fill-economics.ts:247`), else from `refreshedMT` (which gains the echo from the re-decide `_mt`, `ready_to_buy_service.ts:909`), else **null**. The queued row is the only other source, read at `:1345` (`(signal as any).chosenNetEv`), and it carries a net EV, not the three rates; the net-EV legs at `:1391-1393` run `_rpx` → `refreshedMT` → `null` with no snapshot tier at all. So a B1 row where neither the re-price nor the re-decide ran is unstamped by construction, never stamped with a mix. *(Cite corrected per Langston `1585479228348960799`: the earlier `:941` is the re-decide's own `refreshedMT` literal, tier 2, not the snapshot.)* Keys `fee_rate_taker_leg`, `fee_rate_taker`, `fee_rate_maker` in `gateDetail`. Refresh rows that go on to fill stay unstamped (agreed, Langston Q3). **Proof:** unit test, a B1 capture after a re-price carries the re-price's rates; after a re-decide only, the re-decide's; neither, three nulls. **Second eviction point: finding F-1.** `NOT RE-READ` (the snapshot-holds-only-`entryFeeRate` claim, which decides the null leg). **Rider (Langston):** `gateDetail` already carries `repriceRan: _rpx != null` (`ready_to_buy_service.ts:1401`), so the three rates plus that flag make the source auditable without a fourth key.

**C-7 — observation window (proposal only; PM's instruction: no `DEPLOY_WINDOWS.jsonl` row yet).** OBJ-4 is an observation window: it waits for post-deploy rows on staging, xStock across a session boundary.
- **Shape (ruled by Langston):** an **event** window in the register grammar of `scripts/obs-windows.py` (`open` needs `owner`, `opened_at`, `review_by`, `disturbs`, `detail` and exactly one of `end` or `until_event` + `expected_by`). `opened_at` is not amendable (`AMEND_FIELDS`), so the row is filed at Step 6 with the deploy instant, **before the deploy that opens it is pushed** (D-2); Langston grades the row at Step 6. PM's instruction stands: no row before then.
- **The row, to file at Step 6 (values in angle brackets are set then):**
  `{"type": "open", "batch": "B-FEE-BASIS-STAMP", "owner": "cc-c", "opened_at": "<deploy instant>", "until_event": "the first post-deploy xstock_spot maker_taker row in switch_on_shadow_evidence captured inside a US regular session that started after the deploy, with at least one post-deploy crypto_spot maker_taker row already present (the positive control)", "expected_by": "<close of the second US regular session after the deploy, KD-262 holiday spans excluded>", "review_by": "<deploy + 72 h, or expected_by if later>", "disturbs": "a restart drops maker_taker rows still queued in the archive batch writer, and any deploy touching the sink, the orchestrator birth path or the fee rows changes the population being read", "detail": "Scope Files/B_FEE_BASIS_STAMP_PRE_AUDIT.md section 6 C-7 and section 10 OBJ-4 (criterion split per D-1)"}`
- **Close reasons, named now (`CLOSE_REASONS` = completed | replaced | abandoned | superseded):** `completed` only when `until_event` happened and OBJ-4 is graded on it. **"xStock leg not exercised"** (no qualifying xStock row by `expected_by`, e.g. a KD-262 holiday span) **closes `replaced`**, note *xStock leg not exercised*, and a successor `open` row names the next regular session; it is never `completed`, because a crypto-only result is neither a pass nor a fail. `abandoned` only if PM ends the observation without a successor.

---

## 7. FINDINGS

### F-1 — the RTB refresh has a second economic eviction with no durable record

**What:** the refresh re-decide (`ready_to_buy_service.ts:899-947`, only when geometry is recalculated) can return `policyRejection` (`:946`) when the class's fill policy no longer admits either leg. That plan is then deleted at `:1183-1189` with a console line (`[B-CLASS-LEG-FILL-MODE][RTB_POLICY_REJECT]`), a local trace file line (`logRtbTrace`, `logs/rtb_refresh_trace_*.log`), `bulkDeletes.push` and `expiredCount++`. **No archive row, no capture-ledger count, no `recordActiveRtbRefresh`.** It runs before the null-regime-weight guard (`:1208`) and before the exploration reprieve (`:1365`).
**Provenance:** introduced `40b438847` (2026-10-15, B-CLASS-LEG-FILL-MODE), before row 152; row 152's pre-audit (`:114`) states the revalidation failure has exactly one site, which describes B1 and does not mention this path. No reader of `RTB_POLICY_REJECT` or `rtb_refresh_trace` was found (code search + text search; the census cannot see string-keyed log consumers). The refusal-outcome resolver maps stage `fill_policy` to A0 (`refusal-outcome-resolver.ts:84`), the birth site, not this one.
**Why it bears on 107a:** a wrong fee acting here is exactly C-6's terminal case, and the path has no row to stamp. Giving it one is new refusal instrumentation (row 152's class), not a fee stamp.
**Reach: NOT MEASURED** (offline only) — how often this path fires is unknown. **Addition (Langston, at `4cf4008cf`):** the `return` at `:1188` comes before `refreshedAttempted` is incremented at `:1239`, with no function boundary between, so this eviction is absent from both `rejectedInRefresh` (`:1271`, `:1410`) and its denominator; the refresh funnel cannot bound its reach. A reach read uses the trace file or a window of two days or less: the `[RTB_POLICY_REJECT]` line is `console.log`, so it lands in stdout, which staging keeps for about two days.
**Known limit of 107a:** this eviction path stays unstamped and unrecorded; the completion report will say so.
`REVIEWER: claim-only · "what objects settle this, and what other states of the world are consistent with them" · lead (objects confirmed; alternatives listed: a durable row written elsewhere, the trace file read by a job, the path unreachable) · re-derived y (lines read at the ref)`
`DISPOSITION: decision required — no work in this batch; routed to PM as a proposal for Kyle's list (a durable row for the refresh policy-refusal eviction), not filed as a plan row, on #1097`

### F-2 — the System Manual B-4.5 block is duplicated and stale (`:538` = `:953`)
§4. `DISPOSITION: folded into this batch (P-8)`.

---

## 8. AUDIT AIDS RUN

*Amended after PM's Step-2 check (`1585469310069907648`): the `calibration-epoch.ts` runs were missing although P-4 changes that file; added below. Load-bearing claims not routed to a fresh reader now carry `NOT RE-READ`; F-1 carries its `REVIEWER` line.*

**Refs.** Code search and census read the working tree: `git rev-parse HEAD` = `c2b4481fb3d2e49dac3213d9869ccbab8b7b4c45`, tree clean except the untracked `.claude/launch.json` (not program code; census's change marker ignores untracked files, so its header reads as below). History ran at `--ref origin/migration/aws-supabase` = `cc7be609e`. Code at `d2527e55c` differs from `c2b4481fb` only in `server/scripts/w20c/real-deps.ts`, `server/scripts/w20c/replay.ts`, `server/tests/unit/t-w20c-replay.test.ts` — not in any file below, and none calls `decideMakerTaker` (it is absent from the code-search hit list).
Outputs kept for spot-check in the session scratchpad `aids107a/`.

**Code search** (`node scripts/crew-tooling/code-refs.mjs <symbol> --file <declaring file>`), at HEAD `c2b4481fb`:

| symbol | uses / files | hits accounted for |
|---|---|---|
| `decideMakerTaker` (`maker-taker-decision.ts`) | 41 / 9 | 6 production calls (eval-cycle `:832`, RTB `:909`, fill-economics `:133`, `:247`, orchestrator `:1233`, VTS runner `:2194`) — all inherit the echo; the rest are imports and tests (followed: tests construct inputs, unaffected by added result fields). VTS runner: not relevant to recording (VTS rows already carry `entryFeeRate`, scope §6). |
| `MakerTakerDecisionResult` | per `cr-MTResult.txt` | type references in the six callers and tests; additive fields break none (followed). |
| `computeFillEconomics` | 37 / 5 | AEE `:56` import, `:8278` (maker arm), `:8424`, `:8426` (taker arm); `fill-economics.ts:266` (inside `repriceAtAsk`); three tests. All followed. |
| `FillEconomics` | 5 | AEE `:56`, `:2903`, `:2937`, `:2989` — the record, the shadow row, the refusal writer. All followed. |
| `repriceAtAsk` | per `cr-repriceAtAsk.txt` | RTB `:84` import, `:1247`/`:1292` call; tests. Followed. |
| `emitMakerTaker` | 5 / 3 | declaration, orchestrator `:236` import, `:1341` call, `b-evidence-sink.test.ts:25,64,80`. Exactly one production caller. |
| `captureArchivedRefusal` | 21 / 6 | RTB `:95`, `:1379` (B1); orchestrator `:237`, `:1282`, `:1453` (A0/A1, unchanged); tests. B1 followed; A0/A1 not relevant (birth refusals, no re-price). |
| `getCalibrationEpoch` (`server/core/metrics/calibration-epoch.ts`), run at HEAD `4cf4008cf` (clean apart from the untracked `.claude/launch.json`; no code file changed since `d2527e55c`) | **12 production references in 6 files** (corrected below; the code-search figure is withdrawn because it missed three calls) | **Corrected (Langston `1585474454727819356`):** code search misses the call under a dynamic-import destructure. A text grep at `origin/migration/aws-supabase` (`git grep -n getCalibrationEpoch -- server`) gives the full production set, two lines per file: AEE `:6752` (destructure) + `:6764` (call); `refusal-capture.ts:47` + `:283` (`epochFor`); `excursion-cron.ts:52` + `:60`; `vts-service.ts:1119` + `:1130`; `vts-trade-persistence.ts:42` + `:71`; `storage.ts:193` + `:3373`. Three further text hits are comments only (`outcome-feedback-store.ts:324`, `b72-warmup.ts:206`, `calibration-epoch-ledger-check.ts:13`). With the resolver test, 19 uses / 7 files; with the declaration, 20 / 8. Tests also mock the module through `vi.mock` factory keys, not counted here. All followed. **P-4 adds a sibling export and changes `getCalibrationEpoch` not at all**, so none of these readers is touched. Noted for P-4: `storage.ts:3373` maps the mode inline (`mode === 'paper' ? 'paper_sim' : 'live'`), the same mapping C-2 takes from `tradingModeToRunMode`; not changed here. |

**Census.**
- `node scripts/crew-tooling/census.mjs --symbol computeFillEconomics --file server/core/trading/fill-economics.ts` — header `CENSUS computeFillEconomics at c2b4481fb + uncommitted changes (working tree)`; 37 uses in 5 files; reached from `server/index.ts` via `routes.ts:4712` → `ready_to_buy_service.ts:84` and via `index.ts:620` → `active-engine-service.ts:9`; 0 entry points touching it.
- `node scripts/crew-tooling/census.mjs --symbol emitMakerTaker --file server/services/data-archive/switch-on-evidence-sink.ts` — header `CENSUS emitMakerTaker at c2b4481fb + uncommitted changes (working tree)`; 5 uses in 3 files; reached via `data-archive-bootstrap.ts:36` and `trading-engine.ts:5`; 0 entry points.
- `node scripts/crew-tooling/census.mjs --table switch_on_shadow_evidence` — header `CENSUS switch_on_shadow_evidence at cc7be609e + uncommitted changes (working tree)` (run before the tree advanced to `c2b4481fb`; the readers it lists are unchanged at `d2527e55c`); no `pgTable` declaration (raw SQL only); 23 raw-SQL lines, every one accounted for in §3. **Object confirmed from its write site** (`registerArchiveTable(TABLE, …)` with `TABLE = 'switch_on_shadow_evidence'`, `switch-on-evidence-sink.ts:23`, and `refusal-capture.ts:68`).
- `node scripts/crew-tooling/census.mjs --symbol getCalibrationEpoch --file server/core/metrics/calibration-epoch.ts` — header `CENSUS getCalibrationEpoch at 4cf4008cf (working tree)`; 16 uses in 8 files; 7 reached (via `excursion-cron.ts:55`, `active-engine-service.ts:9`, `data-archive-bootstrap.ts:38`, `index.ts:117`, `vts-runner.ts:42`, `routes.ts:7794`, `index.ts:1280`), the test not reached; 0 entry points. Its "cannot see" lines are the symbol-run list quoted below, word for word.
- **"cannot see" (symbol runs, quoted):** raw SQL strings · string-keyed access (obj[name], route strings, config keys, JSON) · dynamic import() with a computed path, require() of a computed path · JavaScript (.mjs/.js/.cjs) anywhere, and shell, Python and systemd files · TypeScript outside both tsconfig includes (scripts/ is the largest) · routes reached by HTTP string · systemd units and cron on a host but not in this repo; PM2 runs dist/ build output, mapped back to server/index.ts by assumption · entry points not using .start / setInterval / cron.schedule / cron.createTask / cronRegistry.register.
- **"cannot see" (table run, quoted):** type-aware uses (--table runs no language-server search) · string-keyed access · shell, Python and systemd files are read for entry-point lines only · computed import()/require() · routes reached by HTTP string · host-only systemd/cron · unlisted scheduler forms.
- **`scripts/` exclusion (not printed by the tool, stated here):** the symbol runs do not see `scripts/`. The one `scripts/` reader of the table, `scripts/analysis/b_xstock_fee_contract_deploy_baselines.sql`, came from the table run's text match and selects named columns.

**History** (`node scripts/crew-tooling/history.mjs <path> --ref origin/migration/aws-supabase`, at `cc7be609e`): `fill-economics.ts` 8 commits / 2 batches · `maker-taker-decision.ts` 6 / 4 (ledger `#504` `:387`, `#503` `:388`, `#1006` `:8182`; `DELETED_COMPONENTS_LOG:328`) · `switch-on-evidence-sink.ts` 5 / 2, 0 ledger rows · `active-execution-engine.ts` 413 · `ready_to_buy_service.ts` 155 · `signal-orchestrator.ts` 226. Documents it listed were opened for the batches in §5. Its own limits: batch-ids only in commit bodies; issues citing by prose name; history before the first commit; phase-scoped sub-batch ids. · `calibration-epoch.ts` (run at `4cf4008cf`): 3 commits, 1 attributed (B-EPOCH-PARITY-FENCE `ecd3f720c`, its scope and pre-audit listed; the whole-number fence at `:64-72`), 2 unattributed (`becf000dc` 2026-06-10 Item 4 Phase B step 2, the introducing commit of the multi-source learning substrate; `ed9be95cd` 2026-06-11 B-5 chunk 1); ledger: `#1045` (`RUNNING_ISSUES:9440`, `updated_by` as a last-writer-wins rollback marker) — not relevant: 107a writes no `module_constants` row.

**The eight blind-spot lines:**
1. **Two value lists agreeing** — the epoch source: `'paper' | 'live'` (site) vs `LearningSource` `'vts' | 'paper_sim' | 'live'` (resolver), compared by hand; C-2.
2. **Literal copies of a list** — `COLUMNS` (`switch-on-evidence-sink.ts:26-38`) vs the migration's `ADD COLUMN` order; compared by hand, P-2/P-3 write them in one commit in the same order, and a unit test asserts the tail.
3. **Properties and fields** — the three new result fields on `MakerTakerDecisionResult`, `FillEconomics`, `RepriceAtAsk`, `refreshedMT`, and the three jsonb keys; every reader of each type enumerated in the code-search table; none destructures exhaustively.
4. **Sibling producers of one label** — `maker_taker` rows: one producer (`:1341`). B1 rows: siblings A0/A1 write the same `gate_decision` shape and are deliberately **not** stamped (birth refusals precede any re-price); stated so a reader does not treat their absence as a gap.
5. **What a site MEANS** — `costs.fee` (per-symbol taker, class rate plus per-pair override) vs `feeRateTaker` (per-class) are recorded as two fields precisely because they can differ; `null` = not resolvable / not stamped, never zero (a zero fee is a real value on a future venue tier).
6. **Error paths** — epoch throw (C-1, wrapped); sink enqueue failure (existing `warnDegrade`, unchanged); a non-finite fee cannot reach the echo, because `decideMakerTaker` already consumes the same numbers and the boot rail refuses a non-finite fee.
7. **A library's own behaviour** — PostgreSQL `ALTER TABLE <partitioned parent> ADD COLUMN` adds the column to every partition, and B70 creates future partitions from the parent; stated from the PostgreSQL documentation, verified on a real database at Step 3 by the migration test (P-2).
8. **Files outside the TypeScript programs** — `scripts/analysis/b_xstock_fee_contract_deploy_baselines.sql` (named columns, unaffected); no `scripts/` JavaScript reads the sink (text search for the table name over `scripts/`, positive control: the `.sql` file is found by the same search).

---

## 9. DEPENDENCIES (named, not done)

PM's order: these are NEW's unshipped work on the same files; 107a is written on top of them and re-read after each lands.

| dependency | files it shares with 107a (from its commits on the branch) | state | what 107a must do |
|---|---|---|---|
| **B-ENTRY-GATE increment E** (RTB refresh re-price on an ask it just ruled expired) — **goes first** | `ready_to_buy_service.ts`, `fill-economics.ts` (by its subject: the re-price) | Step 2 offline, no code yet | **Re-read the re-price and B1 after it lands**; C-6's precedence (`_rpx` → `refreshedMT` → null) is written against today's `:1292` / `:1374-1376`. |
| row 99b B-RTB-REFRESH-INCARNATION | `ready_to_buy_service.ts`, `active-execution-engine.ts` | Step 5 done, parked before Step 6 | on the branch already (read at `d2527e55c`); deploys before 107a. |
| row 99c B-ORCH-BAR-TIME | `signal-orchestrator.ts` | Step 5 done, parked; deploys after 99b | on the branch; the emit site `:1341` must be re-read at Step 3. |
| row 106 B-PAPER-LANE-PROVENANCE | `ready_to_buy_service.ts`, `active-execution-engine.ts`, `refusal-capture.ts`, `signal-orchestrator.ts` | Step 5 done, parked behind the first release | on the branch; writes a different table (Langston Q2). |
| row 9j B-RTB-PROMOTION-RETRY-STORM | `ready_to_buy_service.ts`, `active-execution-engine.ts` | Step 5 done, parked behind the first release | on the branch. |

All five are on the branch except increment E, so the reads above already include their code; the dependency is **deploy order** and, for increment E, **a re-read**.

---

## 10. IMPLEMENTATION PLAN

Each item names the finding or condition it falls out of.

| # | change | from |
|---|---|---|
| **P-1** | `decideMakerTaker` sets `feeRateTakerLeg = costs.fee`, `feeRateTaker`, `feeRateMaker` on `MakerTakerDecisionResult` from its own inputs (`:289-290`, `:348-349`). Pure; no decision changes. | OBJ-1; §4 silence |
| **P-2** | Migration `drizzle/migrations/<date>-b-fee-basis-stamp.sql`: `ALTER TABLE switch_on_shadow_evidence ADD COLUMN fee_rate_taker_leg double precision NULL, ADD COLUMN fee_rate_taker double precision NULL, ADD COLUMN fee_rate_maker double precision NULL;` on the parent. Rollback file committed (`git add -f`), MANIFEST entry after row 152's. Real-database test that a partition inherits the columns. | OBJ-2; C-3; §8 line 7 |
| **P-3** | `COLUMNS` appends the three names after `target_price`; `CommonCtx` unchanged; `emitMakerTaker` args gain the three rates and write them. Unit test asserts the `COLUMNS` tail order. | OBJ-2; C-3; §8 line 2 |
| **P-4** | `calibration-epoch.ts` exports a fail-soft reader (null + caller counter); the orchestrator emit passes `signalId` (in scope, minted `:958`) and `calibrationEpoch` from it with source `tradingModeToRunMode(mode)`, and the three rates **from `_mtDecision`, never re-resolved**. | OBJ-2; C-1; C-2 |
| **P-5** | `FillEconomics` and `RepriceAtAsk` gain the echo from their own `decideMakerTaker` result; `_fillEconRecord` writes the three rates into every fill record (and so the friction-coverage shadow row). | OBJ-3; C-5 |
| **P-6** | RTB: `refreshedMT` gains the echo from `_mt`; B1's `gateDetail` gets the three rates by the net-EV precedence, null when the snapshot is the source; the existing `repriceRan` key (`:1401`) records which source applied, so no fourth key. | C-6 (OBJ-3b, below) |
| **P-7** | `switch-on-evidence-sink.ts` header `:15-19` rewritten (C-4) and a paragraph for the fee columns. | C-4 |
| **P-8** | System Manual: the three-numbers line beside `:550`, with the epoch-bounds-not-fee-specific sentence; the duplicated B-4.5 blocks `:538`/`:953` marked superseded in place. SIM component 17: columns and readers. `STORAGE_POLICY` row 49 judged (retention unchanged). `RUNNING_ISSUES` `#1097` closed with OBJ-4's evidence; F-1 recorded on `#1097` as a known limit. | OBJ-5; Q1; F-2; F-1 |
| **P-9** | At Step 6, before the deploy is pushed: file the C-7 `open` row in `DEPLOY_WINDOWS.jsonl` with the deploy instant, Langston grades it; close it with the reason named in C-7. **At Step 6 the row is OPEN, not stale, so `dt-deploy` refuses the deploy that opens it (exit 5, `obs-windows.py:262-271`) unless it carries `--in-window B-FEE-BASIS-STAMP`.** Once stale it no longer blocks (`:20-21`). | C-7; D-2 |

**Objectives as amended at Step 2** (scope OBJ-1…OBJ-5 stand; one added, one proof widened):
- **OBJ-3b (C-6) — the eviction records its fees.** PROOF: unit test, the three B1 cases in C-6. PASS = rates equal the source the net-EV came from, nulls when the snapshot was the source. FAIL = any rate from a different source than its net-EV, or a value where null is required.
- **OBJ-2 proof widened (C-1/C-2):** the epoch-empty case enqueues with `calibration_epoch = null` and the paper-mode source is `paper_sim`; mutation control as in C-1.
- **OBJ-4 criterion split (D-1, blocking before the window opens).** PREVIOUSLY (scope `:89`): *FAIL = any null on a post-deploy row.* NOW: (a) **the three rates** — a null on any post-deploy `maker_taker` row is FAIL (they come from `_mtDecision` and cannot legitimately be absent); each rate must equal the class's `fee_model` value read at the same time (taker leg allowing a per-pair override, of which there are none today). (b) **`calibration_epoch`** — a separate named leg: a null is graded against the C-1 unavailable counter. PASS = every null row is matched by a counter increment, and the counter is the leg's positive control (forced in the unit test). FAIL = a null with no matching increment, or a non-null value not equal to the epoch row for that source and class. REASON: C-1 writes `null` deliberately on a cold epoch cache, which the old criterion would grade as FAIL.

**Step 3 order:** after increment E lands and PM places Step 3 — re-read the RTB re-price and B1, re-pin, then P-1 → P-8 in one change set; CI; Step 4 at the graded ref.

---

## 11. PLAIN-LANGUAGE SUMMARY

**What the audit found.** Every maker-versus-taker decision uses three fee numbers, and none is written down. The plan records all three at the three places a decision can end for good: when the signal is born, when the trade is filled, and when the RTB refresh throws a plan out because its economics turned negative. Two corrections to the plan as first written: the refresh's throw-out record lives in a different table from the one assumed, which means it needs no database change, and there is a second throw-out path in the RTB refresh that leaves no durable record at all. That second path is outside this batch, so it goes to PM as a proposal for Kyle.

**The plan.** Add the three numbers to the decision's own result so they cannot drift from what was used. Add three empty columns to the evidence table. Fill them at birth, at the fill and at the throw-out, along with the decision's calibration period and its signal id. Nothing about how trades are chosen changes. After deploy, one read on staging confirms the numbers match the live fee table for both crypto and xStocks.
