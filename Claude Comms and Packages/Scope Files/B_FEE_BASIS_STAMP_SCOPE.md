# B-FEE-BASIS-STAMP — SCOPE r1 (CC-B, 2026-12-23)

**change-class: non_architecture**

> Why not `architecture`: the batch adds columns to an existing evidence table and fills them at its
> existing write site; no decision, gate, threshold or routing changes, and no component is added,
> removed or re-keyed. The System Impact Map component 17 row (the evidence sink) gets a judged
> content update for its column list; the System Manual is judged (its retention table line `:12536`
> does not change).

**Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 107a (batch id leads its cell) · `PHASE_19_PLAN` 2.4-FEE-c-iii ·
**issue:** `#1097` (`RUNNING_ISSUES.md:10632`) · **owner:** CC-B · **reviewer:** Langston ·
**PM routing:** PM check 2026-12-23 19:21Z (offline Step 1; settle the row-106 fold here) ·
**board card:** `PVTI_lAHODmulEM4BfQP4zhUb5e4`.
**Read at:** `origin/migration/aws-supabase` = `fbe7fcb30`. Offline: no staging read.

---

## 0. WHAT #1097 ASKS, AND WHY IT EXISTS

`B-XSTOCK-FEE-CONTRACT` (#1010) corrected the xStock fee pair on 2026-09-11 (taker 0.008 → 0.0010,
maker 0.004 → −0.0002, `drizzle/migrations/2026-09-11-b-xstock-fee-contract.sql:7`). Its P8 test asked
whether the corrected fee reached the maker/taker decision, but the decision row records no fee, so P8
read it through a proxy (the margin ratio `r`). The proxy's class (iii) cannot tell a bypass from a thin
genuine survivor, so PASS was unreachable and P8 closed INCONCLUSIVE (116 of 116 maker picks class (iii),
booked-old 0; `B_XSTOCK_FEE_CONTRACT_COMPLETION_REPORT.md`). Langston's ruling (#1097, verbatim):
*"stamp the RESOLVED fee rate and the fee-schedule epoch (not a yes/no) onto the decision row, written
from the same variable the decision consumed, at the decision site, cited by line — a rate re-resolved
at write time proves nothing about what the decision used."*

---

## 1. ARCHITECTURAL READ (1.a)

- **System Impact Map component 17** (`SYSTEM_IMPACT_MAP.md:2415`): the switch-on evidence sink, durable
  store for the three switch-on proofs, `maker_taker` = pick + haircut snapshot. Component row C1
  (`:2500`) names the other writer of the table's appended columns (`ev_reject` via refusal capture).
- **System Manual** `:12536`: `switch_on_shadow_evidence` hot retention 90 d, the documented
  `STORAGE_POLICY.md` §2.5 exception (`STORAGE_POLICY.md:49`). Fee merge site: System Manual `:522`, `:540`.
- **Silence flagged:** neither map says the maker/taker decision consumes **three** fee numbers, not two
  (§2 below). Step 10 adds that line to the System Manual fee section.

## 2. THE DECISION AND WHAT IT CONSUMES (code read at the ref)

**Production `decideMakerTaker` call sites — six** (`git grep -n "decideMakerTaker(" origin/migration/aws-supabase -- server ':!server/tests'`, excluding the definition and comments):

| site | stage | what records it today, and does it carry the fee? |
|---|---|---|
| `signal-orchestrator.ts:1233` | paper, at signal build (before the SQE) | the `maker_taker` evidence row, `emitMakerTaker` at `:1341` — **the only caller of `emitMakerTaker`**; no fee, and no `signal_id` (the context at `:1342` passes none) |
| `ready_to_buy_service.ts:909` | paper, RTB refresh re-decision (throttled) | overwrites the decision fields on the RTB row (`:1436-1448`); no fee |
| `fill-economics.ts:247` `repriceAtAsk`, called at `ready_to_buy_service.ts:1292` | paper, at-ask re-price every priced pass; **takes precedence over `:909`** (`:1340-1346`) | the RTB row; no fee |
| `fill-economics.ts:133` `computeFillEconomics`, called at `active-execution-engine.ts:8278`, `:8424`, `:8426` | paper, **the fill-time test that decides the open** (B-ENTRY-GATE #1224 P4, `active-execution-engine.ts:8122-8125`) | `_fillEconRecord` (`:2903-2923`) on every fill row and the friction-coverage shadow row; **no fee** |
| `xstock_spot/eval-cycle.ts:859`, `vts-runner.ts:2194` | VTS | the VTS trade carries `entryFeeRate` (`eval-cycle.ts:1225-1236`, `vts-runner.ts:2574-2576`) |

The booked trade carries `entryFeeRate` (`active-execution-engine.ts:8655`, `:8760`), resolved at open from the same resolver, not echoed from the decision.

**What the orchestrator decision consumes** (`maker-taker-decision.ts:340-378`):
- the **taker leg** uses `costs.fee` (`:348-349`) — for xStock this is `overrides.feeRateTaker ?? friction.feeRateTaker` (`cost-model.ts:135`; the xStock override map is empty, `xstock_spot/friction.ts:42`, so today it equals the class taker rate, but the path exists);
- the **maker advantage** uses `feeRateTaker − feeRateMaker` (`:370-373`), both from `getFrictionForAssetClass` → `resolveFeeRates` (`cost-model.ts:115-121`, the single reader of `fee_model`).
⇒ **today two distinct values** (no override exists), **but three inputs, and the stamp carries all three**, or a future per-pair override would move the taker leg while the stamp showed the class rate. The fill-time test takes the same three (`fill-economics.ts:65-66`, `:158-159`).

**The "fee-schedule epoch" — no such concept exists** (searched `fee_schedule|feeSchedule|fee_epoch|feeEpoch` over `server`, `shared`, `drizzle`, the System Manual and the Adjustment Framework: only the external reference document's name). **What does exist:** a fee change is a calibration-epoch boundary by design — the 2026-09-11 migration bumps the xStock `calibration_epoch` rows exactly when it changes the fee pair (`2026-09-11-b-xstock-fee-contract.sql:17-23`), and the table already has a `calibration_epoch` column (`switch-on-evidence-sink.ts:34`), filled today only by refusal capture (`refusal-capture.ts:402`). **Proposal (Q1 for Langston):** the epoch stamp is `calibration_epoch` from `getCalibrationEpoch(source, assetClass)` (`calibration-epoch.ts:60`) at the decision instant. It moves for other reasons too, so it bounds which fee schedule was in force rather than naming it; **the three rates themselves name it**. No new epoch counter (building what exists).

**Recoverable already, and why it is not enough:** `cost_environment_snapshots` writes the fee pair per class every 5 minutes with the build sha (`cost-environment-writer.ts:1-35`, B-COST-ENV-CAPTURE KD-142), so the schedule in force at a decision's minute can be looked up. That is a join on time, which is the re-resolution Langston ruled proves nothing about what the decision used; it stays the cross-check for OBJ-4, not the evidence.

## 3. PROVENANCE (1.b)

- **TIER 1 — `emitMakerTaker` / `switch_on_shadow_evidence`** (its row gains fields). Introduced `861ad2cc6` (2026-07-14, CC-A), verbatim: *"B-EVIDENCE-SINK Step-3: durable switch-on evidence sink (table + non-blocking write path at 3 sites + test) … Exposes the applied pFill + strength on MakerTakerDecisionResult so the maker_taker row carries the faithful decision-time haircut snapshot (CC-B pFill-calibration substrate; rtb_signals is transient + holds no snapshot)."* Its header names the isolation rule (Langston Flag A): every emit is fire-and-forget and never throws into the decision (`switch-on-evidence-sink.ts:9-13`). **Disposition (2): relevant, extended to today's intent** — the same pattern this batch follows (the decision result echoes what it applied; the sink records the echo).
- **TIER 1 — `MakerTakerDecisionResult`** (gains three echo fields). Introduced `c595d987e` (2026-07-01), verbatim: *"P19-B7.2 Step-3: maker/taker best-of-both entry decision (the crypto opener) … Per-signal maker-vs-taker ENTRY decision computed once at the shared build convergence … snapshotted onto the RTB row, and read by the [11.8B] open-gate + the B7.1 ranker (single-consistent-number) … Fee delta single-sourced (Langston Q1)."* (found by `git log -S "export function decideMakerTaker" --reverse`, not path-limited). **Disposition (2):** relevant; it gains echo fields, the same move `861ad2cc6` made for pFill and strength.
- **TIER 2 — `resolveFeeRates` / `getFrictionForAssetClass`** (read only). Introduced `2a0cc18bb` (2026-06-10), verbatim: *"B-4.5 Step-3 (LOCAL, pre-Langston-review): DB-governed Tier-1 fee model — fee_model migration + b72 prefetch/boot-assert + single merge site (NaN tombstones) …"*. Intent: one road to the fee fact. **Disposition (1).**
- **TIER 2 — `getCalibrationEpoch`** (read only): the per-(source, class) epoch reader. **Disposition (1).**
- **Corpora searched:** `RUNNING_ISSUES.md` (#1097, #1010, #1059 cites), `B_XSTOCK_FEE_CONTRACT_PRE_AUDIT.md:214-250`, the row-106 scope and pre-audit, System Impact Map, System Manual, `STORAGE_POLICY.md`, git history of the two tier-1 symbols. `bridge/canonical/`: not consulted — every component here postdates the 2026-01/02 governance change.

## 4. THE ROW-106 FOLD — RECOMMENDATION: DO NOT FOLD

Row 106 (`B-PAPER-LANE-PROVENANCE`, #1059) is **Step 5 done** (CI 4/4, Step 4 PROCEED `1585276628320391260`), deploy held. Its scope already excludes this item by name (`B_PAPER_LANE_PROVENANCE_SCOPE.md:49`: *"The resolved fee rate and fee-schedule epoch on the decision row — B-FEE-BASIS-STAMP (#1097) … This batch does not take it."*). The objects differ: row 106 writes `signal_eval_provenance` at the archive sites; #1097's object is the `maker_taker` evidence row, a different table with one writer. Folding would reopen an approved Step 4 for a change that shares neither table nor write site. **Q2 for Langston: confirm row 107a stands alone.**

## 5. OBJECTIVES

**OBJ-1 — the decision echoes the fees it consumed.** `MakerTakerDecisionResult` gains `feeRateTakerLeg` (the `costs.fee` the taker leg used), `feeRateTaker`, `feeRateMaker` (the pair the maker advantage used), set inside `decideMakerTaker` from its own inputs.
*PROOF:* unit test in the maker-taker suite. PASS = the three fields equal the inputs, including a negative maker rate and a `costs.fee` that differs from `feeRateTaker`. FAIL = any mismatch.

**OBJ-2 — the evidence row records the echo.** Three columns appended to `switch_on_shadow_evidence` (`fee_rate_taker_leg`, `fee_rate_taker`, `fee_rate_maker`, all `double precision NULL`; migration before code, the table is partitioned so `ALTER TABLE … ADD COLUMN` on the parent), `COLUMNS` extended in the same order, and `emitMakerTaker` fills them **from `_mtDecision`, never by re-resolving** (`signal-orchestrator.ts:1341`). `calibration_epoch` filled on the `maker_taker` row from `getCalibrationEpoch` at the decision, and **`signal_id`** (column exists, `switch-on-evidence-sink.ts:34`) filled from the attempt id already minted in the orchestrator, so the row joins to its signal by id instead of by symbol, strategy and time (the P8 join was ±600 s on symbol + strategy).
*PROOF:* unit test. PASS = the enqueued row carries the decision's values when the fee cache is changed between `decideMakerTaker` and the emit. **Mutation control:** a variant that re-resolves at write fails the test. FAIL = the row carries the re-resolved value or a null.

**OBJ-3 — the fill-time test records its fees too.** Since B-ENTRY-GATE (#1224) P4 the open is decided by `computeFillEconomics` at the price actually paid (`active-execution-engine.ts:8122-8125`, `:8278`, `:8424`), after the RTB refresh and re-price have overwritten the birth decision (§2). So the birth stamp alone records a decision that may not be the one that opened. `_fillEconRecord` (`:2903`) gains the same three echoed rates, taken from the `FillEconomics` result (which gains the echo the same way, `fill-economics.ts:140-141`, `:254-255`), so every fill row and the friction-coverage shadow row carry them.
*PROOF:* unit test on `_fillEconRecord` / `computeFillEconomics`: PASS = the record's rates equal the inputs the test consumed, with a negative maker rate. The RTB refresh and re-price write only the transient RTB row; **Q3 for Langston:** confirm that recording birth (OBJ-2) and the deciding fill-time test (OBJ-3) is sufficient, with the refresh stages left unstamped because their result is superseded at fill.

**OBJ-4 — live read after deploy (Step 7).** A `dt-sql` read of `maker_taker` rows captured after the deploy. PASS = every xStock row's three rates equal the live `fee_model` xStock pair, and every crypto row's equal the crypto pair (the crypto rows are the positive control that the write fires at all), and `calibration_epoch` equals the live paper epoch for that class; population named with its count and window. FAIL = any null on a post-deploy row, or any rate unequal to the live pair. If xStocks are closed for the whole window (KD-262), the xStock leg is reported **not exercised**, never passed.

**OBJ-5 — governance.** System Impact Map component 17 column list; System Manual fee section gains the three-numbers line (§1 silence); `STORAGE_POLICY.md` row 49 judged; `RUNNING_ISSUES` #1097 closed with the evidence; `SPRINT_TO_LIVE_PLAN` row 107a and `PHASE_19_PLAN` 2.4-FEE-c-iii.

## 6. WHAT THIS BATCH DOES NOT DO

- It does not re-run P8 or re-open #1010. With the stamp in place a future check can read the fee directly; that read is not this batch's evidence.
- No change to the VTS sites (§2 table): the VTS trade already carries `entryFeeRate`, and VTS is not the trading pipeline.
- No threshold, gate or score changes; the edge-finding method is not loaded (it records an input).

## 7. KD-207 r4, DEPLOY, OBSERVATION

- **KD-207 r4:** expected **outcome-neutral** — the decision is unchanged and no learner reads the new columns; Step 2 declares it with the streams named.
- **Deploy:** migration then code, through `dt-deploy`, in the release queue after row 106 per KD-185; Step 6 names every open window. No observation window of its own beyond OBJ-4's read.
- **Retention:** unchanged (90 d).

## 8. REVIEWER RECORD
- REVIEWER r1: claim-only (four claims: one `emitMakerTaker` caller; six sites, one durable record; three fee inputs and no fee epoch; the refresh can change what opens) · *"what other states of the world are consistent with the objects?"* · hits: other stages DO record decisions (fill economics, VTS trades, RTB row); `cost_environment_snapshots` holds fee history; the re-price and the fill-time test supersede the birth decision; the evidence row has no `signal_id` · re-derived y (`active-execution-engine.ts:2903-2923`, `:8122-8125`, `:8278`, `:8655`; `ready_to_buy_service.ts:1288-1296`, `:1340-1346`; `cost-environment-writer.ts:1-35`) → folded as §2's table, OBJ-2's `signal_id`, OBJ-3.

## 9. PLAIN-LANGUAGE SUMMARY

When the system chooses between a resting order and a crossing order for an xStock, it does not write down which fee it used, so in September we could not prove the corrected xStock fee had reached that choice. This batch makes the choice report the fees it actually used and saves them, with the calibration epoch, on the record written when the signal is born and on the record of the final check that decides whether the trade opens. Nothing about how trades are chosen changes.
