# B-EXCURSION-RECORD — SCOPE

change-class: architecture

**r2 · 2026-12-23 (r1 `228554c27`; r2 folds PM's Step-1 check `1585092565982511315`: full provenance for both close records, three more corpora, OBJ-6 verification) · NEW Claude (CC-B) · sprint row 104 (`SPRINT_TO_LIVE_PLAN.md`), MASTER_PLAN §2 item 6 · Phase 19**
**Source ref for every citation:** `origin/migration/aws-supabase` at `874df4a91` unless stated.
**Plan row, verbatim (row 104):** *"early (Langston F5): capture costs calendar time - record how far trades travel; row 130 (25-17b) is blocked on it by ruling · + `#1061` (the target gate's floor and ceiling are in different units; gated by this row's ratchet) · KD-207 r4 (2026-12-06): qualified before the first use of its own fields, after row 100; its Step 2 declares **outcome-neutral** or **epoch-resetting** with streams and cells named (rule in row 99)"*.
**Sequencing this scope respects:** Steps 1–5 are offline work. No deploy until after row 100 (KD-207 r4, the row-99 rule at `SPRINT_TO_LIVE_PLAN.md:444`).

## 0. What this batch is for, in one paragraph

When a trade is open, price moves for it and against it before it closes. How far it went in its favour, how far against, and how long it took to get there are the facts the target-geometry calibration (rows 129 and 130, roadmap 25-17 / 25-17b) needs, and the four refused target ceilings may not be re-derived until those facts exist (`PHASE_19_PLAN.md:582`, row 2.4g-3, the ratchet; repeated as a standing constraint at `SYSTEM_MANUAL.md:463`). Today nothing records them durably. This batch designs that record, writes it for every closed trade on both lanes (VTS and paper), and removes the dead columns that only pretend to hold it.

## 1. Edge-finding method (CLAUDE.md rule 31)

Loaded. **This batch sets, fits or changes no threshold, gate, score or calibration value.** It decides what data to collect so that a later calibration can be done properly, which is KD-216's exception (1): *"where part of it is needed now to know what data to collect before calibration"* (`1-system-manual/pm/DECISIONS.md:240`). The calibration that will consume the record (rows 129/130) runs the full method at its own Step 1. What this batch owes the method: the record must carry the units, population labels and boundaries that method step 2 (eligible cases, whose outcomes we see) and step 3 (time-ordered split) will need — objective 3 below.

## 2. Architectural read (1.a)

- **System Impact Map:** the trailing exit controller's high-water mark and latches are TICK-DRIVEN off `triggerPrice`, and *"a skip is a dropped observation, not a no-op"* (`SYSTEM_IMPACT_MAP.md:425`, `8a-P2`). The TEC rows at `:1548` and `:1621-1624` name `getTrailingState` / `clearTrailingState` / `initializeTrailingState`. **The SIM has no entry for an excursion record — a governance gap this batch fills at Step 10.**
- **System Manual:** `:463` carries the ratchet; `:5442` shows `highWaterMark` in the TEC state shape; `:5911-5913` the two-price rule (`triggerPrice` decides touch, `currentPrice` books the exit; a `null` trigger is no decision, never a midpoint fallback). **The Manual does not define MFE, MAE or time-to-target anywhere** — a gap filled at Step 10.
- **The sampling ruling that already exists, cited not re-derived:** `RUNNING_ISSUES.md:1620` (Langston, re-derived): `latestEquityTick` is a last-write-wins map with no history, polled by the exit monitor on its own cycle — *"a sub-4s excursion that reverts is invisible to BOTH"*. `PHASE_19_PLAN.md:582` draws the consequence: an MFE taken off that instrument *"IS THE MFE OF THE SAMPLER"*.

## 3. Provenance read (1.b)

**Corpora searched:** `RUNNING_ISSUES.md`, `BATCH_CATALOG.md`, `PHASE_19_PLAN.md`, `POST_AUDIT_ROADMAP.md`, `pm/DECISIONS.md`, `Claude Comms and Packages/Scope Files/`, `Langston Design Asks/` and **`Batch Completion/`** (by filename and by `excursion|mfe|mae|highWaterMark`); **former names** — `closed_trades` was `paper_sim_trades` until `1c5c8839f` (2026-07-03, P19-B-RENAME), searched under both; `git log -S` not path-limited; **`bridge/canonical/`**.
- **`bridge/canonical/` — consulted, NO coverage of excursion, MFE, MAE or a high-water mark** (all 14 files — 12 documents and 2 JSON — `git grep` at the ref; the same search finds `paper_sim_trades` in 3 of them, so it can see the corpus). It records `paper_sim_trades` as *"All paper trades (open + closed)"* (`DawnTrader_System_Architecture_Execution_Flow.md:865`), created at open and set `status='closed'` at close (`:665`, `:682`), owned by the Execution Engine (`DawnTrader_System_Invariants_Design_Guarantees.md:216`). **So the pre-governance design never specified a path record for a trade** — the gap is original, not a regression.
- **Completion reports:** four hits; two are the ratchet and an unrelated table-size use. The binding one is `B_PRICE_SIDE_BY_JOB_8A_P2_PROGRESS_REPORT.md:141`: a per-cycle minimum *"is a minimum OVER SAMPLES"*, so it is at least the true minimum and *"can be true of the samples and FALSE of the market"* — the same sampler limit as §2, measured on the exit trigger.

| component | tier | what it was built to do | disposition |
|---|---|---|---|
| `mfe` / `mae` columns on `trades` (`shared/schema.ts:850-851`) and `paper_trades` (`:1355-1356`) | 1 (removed or re-pointed here) | Introduced `b568f3a00` (2025-10-12, Replit era): *"Add MFE/MAE metrics to paper trading performance, integrate a strategy alert system, and log more detailed telemetry data for signal generation and conflict resolution."* That commit added the columns and a READER (`server/services/paper-metrics.ts`); **no writer was ever added** — `git grep` at the ref finds assignments only in `stage-b-validator.ts:420-421`, a local random simulation that never reaches a table. Both tables are recorded empty, and `paper_trades` retired at `#573` (`B_GEOMETRY_REACH_BASELINE_SCOPE.md` §1e-bis, positive control recorded there). | **(5) disconnected, should be deleted** — subject to the Step 2 state-write and reader census (rule 18 mechanics: `DELETED_COMPONENTS_LOG`, archive). The new record lives on the live trade records, not here. |
| TEC `highWaterMark` (`trailing-exit-controller.ts:952` init, `:1108-1110` raise; persisted to `/tmp/trailing-states.json`, `trade-safety.ts:1022-1030`; cleared at close) | 2 (read, not changed) | Working state for the trailing/break-even ladder — upside only, tick-sampled, deleted at close. | (1) still correct for its job; **not a source for this record** (it is the sampler's view, §2). |
| VTS closed-trade record (`Phase10TradeRecord`, `vts-runner.ts:4482` onward) | 1 (gains fields) | Introduced `e3822f81e` (2026-01-09, Replit era), verbatim: *"Refactors VTS Runner to integrate Phase 10 canonical metrics, including per-pair market regime calculation and dynamic strategy mapping."* Its attached directive (`attached_assets/Pasted--Directive-11-0E-1-VTS-Modernization-Regime-Driven-Simu_1767999848141.txt`) states the purpose: *"Generate virtual trades to feed Telemetry + Predictive Learning"* (line 34) and *"generates meaningful data for both telemetry (pair ranking) and predictive learning (ML calibration)"* (line 227). An excursion record is that purpose carried one field further. | (2) relevant, needs the new fields. |
| `closed_trades` writers (`server/storage.ts:3396`, `:3400`, `:4216`; table `shared/schema.ts:1793`) | 1 (gains fields) | Born `paper_sim_trades` in `9944e8013` (2025-10-10), verbatim: *"Implement database schema and storage methods for paper trading simulation, including trades, open positions, and trade logs."* Renamed `1c5c8839f` (2026-07-03): *"paper_sim_trades -> closed_trades (atomic bundle; the both-systems closed-trade sink)"*. Given a paper/live column by `ea36f7726` (2026-08-21, B-BALANCE-TRUTH Step F, #618): *"give closed_trades the paper/live column every other trading table already has, and make all seven readers filter on it"*. Since B-CLOSE-WRITER-COSTS (closed 2026-11-14) every writer states cost, class and mode with no table default. ⇒ **the new fields follow that last rule: every writer states them, or states why it could not (a refusal reason), never a default.** | (2) relevant, needs the new fields. |
| `stage-b-validator.ts` simulated MFE/MAE | — | Random-outcome validation report. **Already on the ledger** (`RUNNING_ISSUES` #136 legacy register; `#919` area, homed at `B-GUARD-COVERAGE-AUDIT`, owner CC-C). | No new finding; cross-reference only. |

**Not found:** the original "Langston F5" ruling text. **Owed at Step 2:** the exact writer count and every call site for both records (the §9.5(a) census); the three line numbers above are leads from a name search, not a census. It is repeated in `Langston Design Asks/KD-159_calibration-dependency-review_coltrane_r1.md:873`; the Discord record is not yet searched — owed at Step 2.

## 4. Objectives and verification

**OBJ-1 — Decide how the record is measured, from a census, with Langston.** Census every place a price is observed for an open position, per lane (VTS, paper) and per class (crypto, xStock), and settle two design calls in the Step 2 document:
- **Sampling.** The record must describe the PRICE PATH, not what a poller happened to see (§2). My recommendation going in: compute each closed trade's excursion at close from the raw bars covering [entry, exit] — the source `B_GEOMETRY_REACH_BASELINE_WORKING_RECORD.md:91` already used for 1,288 crypto trades — and keep the TEC's tick view out of it. Step 2 must show the bar source exists, at what resolution, per class (xStock's active path runs on 15-minute bars, `SYSTEM_MANUAL.md:13134`; a trade shorter than one bar is a stated limit, not a silent zero).
- **Basis.** Which side of the book counts as "how far it went" for a long: the price-side rule says a trigger, fill or booking takes the side a counterparty fills (BUY on the ASK, SELL on the BID; System Manual §18.0.1, `SYSTEM_MANUAL.md:5923`). Step 2 states which side each field uses and what a bar source can and cannot supply.
*Verification:* the Step 2 document carries the census (§9.5(a) at every hop) and both rulings, and Langston clears it.

**OBJ-2 — Write the record for every closed trade, on both lanes.** At minimum, per trade: favourable and adverse excursion in price, in risk units (distance to the stop at entry) and in ATR at entry; time to the favourable extreme; whether and when the target distance was first reached; the sampling source and basis used; and a refusal reason when it could not be computed (never a zero for "unknown"). No new hard-coded decision constant.
*Verification:* unit tests on known paths (a trade that touched target then reversed; a trade that never moved; a gap through the stop; a trade shorter than one bar), each with the expected numbers; a mutation that drops the adverse side or swaps the basis goes red. At Step 7, a fresh close on each lane shows the fields populated, with a positive control that the reader can see a non-empty value.

**OBJ-3 — Make the record usable by the calibration that waits on it.** Fields carry what rows 129/130 and `#1061` need: both units (R and ATR, so the target gate's floor and ceiling — `RUNNING_ISSUES.md:10110-10118` — can be compared in one unit), strategy, class, regime, lane, and the population boundaries the ratchet already names (do not pool across the `B-PATTERN-ENUM-DRIFT` deploy, `PHASE_19_PLAN.md:582`; `calibration_epoch`, `ADJUSTMENT_FRAMEWORK` rule 7).
*Verification:* the Step 2 document maps each consumer's need to a field; Langston clears the map.

**OBJ-4 — Remove the dead columns.** `mfe` / `mae` on `trades` and `paper_trades`, after the state-write and reader census (§9.5(a-ii)), with the reader in `paper-metrics.ts` dispositioned in the same commit.
*Verification:* tsc and tests green; `git grep` at the ref shows no surviving reader; `DELETED_COMPONENTS_LOG.md` entry with blast-radius evidence.

**OBJ-5 — Declare the row-99 class at Step 2.** Expected **outcome-neutral**: the batch records, it decides nothing. Step 2 names the streams and cells and the check that would detect a changed decision, opportunity set or outcome (row-99 rule, `SPRINT_TO_LIVE_PLAN.md:444`), and files a `DEPLOY_WINDOWS.jsonl` `open` row if Step 7 reads a window.
*Verification:* the declaration is in the Step 2 document and Langston checks it at Step 4.

**OBJ-6 — Backfill question, for Langston.** If the bar source in OBJ-1 covers past closes, a backfill shortens the calendar time row 130 waits on, which is the reason this row was placed early. Step 2 states what a backfill could cover, labelled by epoch and enum boundary, and whether it belongs in this batch. **Recommendation: decide at Step 2, not here.**
*Verification:* the Step 2 document states, per lane and class, the date range the bar source covers and the count of closed trades inside it (with the query and a positive control), and Langston rules in or out. **If ruled in:** backfilled rows carry a provenance mark distinguishing them from rows written at close, a re-run over the same range reproduces the same values, and a sample of at least 20 backfilled trades per class is checked against the bars by hand. **If ruled out:** the record says so and why, and the row's calendar cost stands.

## 5. Out of scope
- Any target, ceiling, gate or calibration change (rows 129/130).
- The TEC's high-water mark and trailing behaviour (unchanged).
- The main Dashboard and the AI pages (Kyle 2026-10-19).

## 6. Risks
- **Sampler masquerading as path** (§2) — the whole reason for OBJ-1.
- **Write-path cost on close** — bar reads at close must not delay a close; Step 2 states where the computation runs and what happens if bars are not yet available (a refusal reason, retried, never a blocked close).
- **Two lanes drifting** — one computation shared by both lanes, not two copies.
