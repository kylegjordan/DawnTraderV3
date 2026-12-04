# B-XSTOCK-ATR-RECORD — SCOPE

change-class: architecture
owner: CC-C (ANALYST Claude) · plan: `SPRINT_TO_LIVE_PLAN.md` row 196a · decisions: KD-105 (placement), KD-161 (moved ahead of the ATR-dependent xStock evidence), KD-165 (widened from capture to routing), KD-169 (before the FORWARD study counts; the KD-164 backtest does not wait) — `1-system-manual/pm/DECISIONS.md` · status: STEP 1 of 11 · **r2** (folds Langston send-back `1578338936596471841`: B-1..B-4, Q1, Q3, minors)
facts cited at: `origin/migration/aws-supabase` = `1c1ba13135fb795962c875553f8d62acc52a29e1` (re-checked at `7c61c83e7`: no change under `server/` or to the plan, System Manual or System Impact Map between the two); r2 code citations re-read at `ffb9b61c2`; staging reads 2026-12-04 08:50–10:10Z via `dt-sql` (queries in §7). Langston's own re-reads of the same windows (a few minutes later, rolling windows) are quoted beside mine where they differ.

**Why architecture:** it changes what the signal orchestrator carries into the RTB queue and onto the paper position, and through that the TEC exit path for xStock paper trades (core engine paths). The governance checker grades this class's full document set.

---

## 0. What the batch is for (plain language)

The system works out an ATR (the volatility measure) for every xStock it evaluates, and keeps it in the stored evaluation record. But on the way to the paper trade it is dropped, so every xStock paper trade is saved with no ATR, while crypto trades keep theirs. The VTS's own xStock trades keep it; the shadow trades the RTB writes into the VTS table do not. The exit record has a slot for ATR and nothing fills it, for any class.

Kyle's reason (KD-165): break-even and trailing are off today (KD-36), but if they are turned back on, each trade must already carry its own ATR, because the TEC reads only the trade's value. And the ATR should be recorded with each trade and each exit, for calibration.

**Finished outcome:** every new xStock paper trade and RTB shadow trade carries the same decision-time ATR the system used to judge it; every exit record carries an ATR with its source; and the TEC change this causes is stated, tested and confirmed intended: **xStock paper and shadow trades stop exiting through the TEC's simple fixed stop-or-target check and start exiting through the same exit engine crypto already uses** (objective 5).

**The line for Kyle (PM may use it as written):** *"Today every xStock paper trade exits on a plain fixed stop-or-target check, because it has no ATR. Once it carries its ATR, its exits are decided by the same exit engine crypto trades already use. With break-even and trailing still off (KD-36), that engine is meant to exit at the same stop and target, and it adds the wait for trading halts, splits and ex-dividend gaps. Step 2 must prove the stop and target do not move."*

---

## 1. The defect — measured, located, and its history

**Measured (staging, `closed_trades` opened in the last 14 days; rows are written at open):**
| class | rows | carry an ATR | `atr_at_open` |
|---|---|---|---|
| crypto | 74 | 74 / 74 (key `atr`) | **12 / 74 present and positive** (key first written 11-21) |
| xStock | 261 | **0 / 261** | 35 / 261 present, **every one the literal number 0** |

⚠️ **Which key the TEC reads (r2, Langston B-2):** the engine reads `atr_at_open`, not `atr` — `server/services/active-execution-engine.ts:4254` `const atrAtOpen = metadata?.atr_at_open ? parseFloat(metadata.atr_at_open) : 0;`. So the crypto population that actually reaches the TEC with an ATR is **12 / 74 closed** plus **3 / 3 crypto rows in `active_open_positions`** (positive), not 74 / 74. r1 used the 74 / 74 on `atr` as the trailing-path control; that is withdrawn — it measured the carried key, not the key the exit path reads.

**Control (the ATR exists upstream):** `signal_eval_provenance.ind_atr`, last 24 h — xStock **661,926 / 661,926 rows positive, 456 symbols**. So xStock ATR is computed and stored at every evaluation.

**Where it is dropped (rule-24 outcome 1, real defect):**
- `server/services/signal-orchestrator.ts:1725` stamps `atr: sizingContext.atr` into the SQE signal metadata that is queued to the RTB. For xStock `sizingContext.atr` is unset; the per-symbol `marketContext.atr` holds the value.
- The same file already reads the right fallback twice: `:1445` `atrAtOpen: marketContext?.atr ?? sizingContext.atr ?? null`, and the reach gate (B-ENTRY-GATE P8) reads `marketContext?.atr ?? sizingContext.atr`. The comment above `:1725` records the gap itself (Langston inc-B Step-4 C-2).
- The xStock dispatch builds the two objects separately: `server/asset_classes/xstock_spot/active-dispatch.ts:283-293` builds `sizingContext` with no `atr`; `:294` `const marketContext = { atr: input.atr, high24h: input.high24h, low24h: input.low24h };`.
- The metadata is spread onto the position; the engine writes `atr_at_open: metadata.atr ?? 0` at `server/services/active-execution-engine.ts:7777` — hence a literal 0.

**History (the provenance read, 1.b):**
- `0fcd19b14` (2026-04-23) *"B65.2: Functional trailing exits — engaged in VTS + paper, Phase-11 TEC deleted"* — created the at-open ATR snapshot and the `?? 0` engine stamp. Intent: every trade carries its own ATR for the break-even lock and trailing.
- `44196761c` (2026-07-22) *"P19-B8.5e Step-3 BLOCKER: … ATR-zero is a GOVERNED floor (B6.5b), not a fresh defect"* — found `atr_at_open` = 0 on 15/15 live positions and ruled it outcome 2: the TEC's hard stop/target floor (`tec-evaluator.ts:355-378`, P19-B6.5b) deliberately covers a missing ATR, so the position still closes; whether to carry ATR was a scope call.
- `43616e4a0` (2026-07-25) *"P19-B8.5k Step-3: restore the ATR carry + neutrality test + pre-audit (B-ATR-RESTORE)"* → `4dc65b8f2` (same day) *"P19-B8.5k rollback: revert the atr carry — sizingContext.atr is a shared value (#581)"* → `adf1002b1` (2026-07-27) *"P19-B8.5l Step-3: fix the shared-atr source + re-enable the carry (#581)"*. B8.5l fixed the cross-symbol leak by re-stamping `sizingContext.atr` per pattern symbol; it did not cover xStock, whose ATR sits on `marketContext` (System Impact Map `:279`, System Manual `:422`). ⚠️ **The comment above `:1725` records B8.5k's claim that the carry is "Exit-neutral (B8.5k T1/T2; trailing off)".** That claim was tested for crypto in July, before `8a-P2` moved the trailing state machine's trigger; objective 5 re-proves it for xStock at today's code rather than inheriting it.
- **P19-B8.5f OBJ-2/3 — the RTB contract deliberately does NOT require ATR** (r2, Langston B-4). `server/core/rtb/ready_to_buy_service.ts:203-206`: *"★ DELIBERATELY NARROW (Langston's Step-1 carry): … `atr` is NOT required — B6.5b's hard-stop/target FLOOR governs its absence and forcing it would silently re-activate ATR trailing that has never run on the active path (OBJ-3, a Kyle scope call)"*. **This batch does not change that contract** (an absent ATR is still admitted), but it does the thing the comment warns about for every xStock signal that has one: it moves those trades off the floor and onto the trailing state machine. That is why objective 5 is the headline, and why it needs the intended-ness confirmation the comment says is Kyle's.
- KD-165 (2026-12-03) is Kyle's answer to the scope call `44196761c` left open: carry it.

**Candidate fix (Step 2 confirms):** read `marketContext?.atr ?? sizingContext.atr` at the `:1725` stamp, matching `:1445` and the gate. It leaves `sizingContext` untouched, which keeps the #581 rollback reason satisfied (no shared-value write).

**Alternatives the fresh reader raised, re-derived at the ref (§6):**
- *ATR set on `sizingContext` before `:1725`:* every `sizingContext.atr =` write in `signal-orchestrator.ts` is at `:2647` (pattern pass) and `:3050` (quant pass), both inside the crypto `evaluateSymbol` flow; the xStock dispatch (`server/asset_classes/xstock_spot/active-dispatch.ts:283-293`) builds `sizingContext` with no `atr` and puts the value on `marketContext` (`:294`). Ruled out.
- *ATR zero at source:* the dispatched value is `mceContext.indicators?.atr` (`eval-cycle.ts:1438`); the stored evaluation record takes `detectIndicators.atr` (`:627-629`), a spread copy of the same `mceContext.indicators` (`:425`). The stored value is positive on 661,926 of 661,926 xStock rows. Ruled out.
- *Another writer of `atr_at_open`:* `storage.ts:3563` copies `atr_at_open` from the pending position's metadata onto the closed row when a maker order never fills — a copy, not a source. Ruled out as an origin.
- *Lost between the stamp and the engine (RTB persistence, promotion hand-off):* crypto signals take the same RTB-to-engine path and arrive with `atr` on 74 of 74 trades, so the path keeps the key. **Re-read by Langston at the ref (r2, Q1):** the RTB reads `meta.atr ?? meta.atrAtOpen` at the geometry floor (`server/core/rtb/ready_to_buy_service.ts:2279`) and at the shadow writer (`:2607`), and the engine stamps from `metadata.atr` at `active-execution-engine.ts:7777`. **`NOT RE-READ`, narrowed to one hop: the `rtb_signals` metadata persist → rehydrate round trip** (does a key written into the queued signal's metadata survive the queue's write and read back unchanged for xStock). Step 2 traces that hop before the fix is fixed.

---

## 2. Objectives

| # | objective | PROOF (PASS / FAIL) |
|---|---|---|
| 1 | **Paper trade carries the decision-time ATR.** Every xStock paper position opened after the deploy instant carries the same ATR the orchestrator used for that signal; crypto unchanged. | **PASS:** `dt-sql` on `closed_trades` + `active_open_positions`, **rows opened after the deploy instant**: xStock `metadata.atr > 0` and `atr_at_open > 0` on every row, or a named reason on each row that lacks it; crypto `atr_at_open` stays present on every row opened after deploy (control — the key the TEC reads, §1). A spot check of 5 xStock rows matches `signal_eval_provenance.ind_atr` for the same symbol at the decision time within one evaluation. **FAIL:** any xStock row with no ATR and no reason, or a crypto row losing it. |
| 2 | **No fabricated zero in the record.** An absent ATR is stored as absent, not as the number 0. The TEC's floor behaviour for a genuinely absent ATR (P19-B6.5b) is unchanged. | **Writer and reader census (r2):** Step 2 names every `?? 0` on the ATR path and rules each. The readers already turn an absent value into 0 before the TEC sees it — `active-execution-engine.ts:4254` (`metadata?.atr_at_open ? parseFloat(…) : 0`) and `:7863` (`atr: Number(…metadata?.atr ?? 0)`, the divergence evaluator), `vts-runner.ts:1154` (`atrAtOpen: input.atrAtOpen ?? 0`), `:4032` and `:4841` (`atr: trade.atrAtOpen ?? 0`) — so removing the write-side `?? 0` at `:7777` cannot make a genuinely absent ATR skip the floor. **PASS:** a unit test opens a position with no ATR and shows the stored field absent AND the TEC still taking the floor path; post-deploy `dt-sql` finds zero rows **opened after the deploy instant** with `atr_at_open` = 0. **FAIL:** a 0 written for an absent value, or the floor path changed for an absent ATR. |
| 3 | **RTB shadow trade carries it.** The shadow trades the RTB writes into the VTS table (`server/core/rtb/ready_to_buy_service.ts:2607`) get the same ATR. | **PASS:** `dt-sql` on `vts_open_trades` shadow xStock rows opened after the deploy instant: `context.atrAtOpen > 0` on every row or a reason. Pre-deploy baseline (`vts_open_trades`, opened in the 7 d to 2026-12-04 ~09:00Z): xStock shadow **4,319 rows / 361 symbols, every one `atrAtOpen` = 0** (present, zero; Langston's re-read 4,318); xStock VTS-own 2,551 / 2,551 positive (Langston 2,549 / 2,549); control — crypto shadow 306 / 306 positive, so the shadow writer carries ATR when it is handed one. **FAIL:** a shadow row still without ATR and no reason. The exit-path consequence for these rows is objective 5's lane (b). |
| 4 | **Exit record carries ATR, with its source and a check that it is not a copy.** Both writers of the exit record (`active-execution-engine.ts:5363`, `vts-runner.ts:3373`) fill the existing column `atr_at_exit`. **(i) Quantity: the symbol's ATR as of the exit cycle** — the column name's meaning — not the ATR the decision used, because that one is already the trade's carried at-open value and is already in the record as `state_snapshot.atrAtOpen` on vts-runner rows (`vts-runner.ts:3444`; 3,211 / 3,211 present). **(ii) Carrier:** the value goes in the existing `atr_at_exit` column (no migration — it is already one of the archiver's fixed 20 columns, `server/services/exit-decision-archiver.ts:21-41`); its source and as-of instant go in two new `state_snapshot` keys, `atrAtExitSource` and `atrAtExitAsOf` (free; no column, no migration on the monthly-partitioned table). The engine writer also gains the `atrAtOpen` snapshot key the vts-runner writer already has (absent on its 286 rows). **(iii) Source:** one the system already computes in that cycle — xStock: the latest stored evaluation (`signal_eval_provenance.ind_atr`); crypto: Step 2 names a source that exists (§4 gap: the crypto stored evaluation is almost empty) or records a named reason. | **PASS:** `dt-sql` on `exit_decision_archive`, rows written after the deploy instant: `atr_at_exit` non-null AND `state_snapshot->>'atrAtExitSource'` in the named set, on all four source × class cells, or a named reason; **the discriminator beyond non-null:** on rows whose trade was held across more than one evaluation, `atr_at_exit` differs from `state_snapshot->>'atrAtOpen'` on at least one row per class — equal on every such row in a class is a copy and a FAIL, and a 5-row xStock spot check matches `ind_atr` at the latest evaluation at or before the exit. Pre-deploy baseline (14 d): **0 of 3,497** rows filled (r2 re-read: 3,211 vts-runner + 286 engine; r1 read 3,494), every source and class. **FAIL:** a cell still empty with no reason, a copied value, or a re-implemented ATR. |
| 5 | **HEADLINE — the TEC exit decision for xStock moves from the floor to the trailing state machine, in BOTH lanes, and that move is stated, tested and confirmed intended.** The branch flip, at the ref (`server/services/tec-evaluator.ts`): today xStock carries no ATR, so `:365-366` — `const atrUnavailableForTrailing = !(input.atr > 0); if (!input.useTrailing \|\| atrUnavailableForTrailing) {` — sends it to the hard stop/target floor; with an ATR it skips that block and enters `:392` `if (input.useTrailing && input.atr > 0) {`. Every caller hardcodes `useTrailing: true` — the engine at `active-execution-engine.ts:4355` and the VTS runner at `vts-runner.ts:4041` and `:4850` — so the ATR alone decides the branch. The code's own comment at `:430-435`: *"With `useTrailing: true` and a live ATR the hard floor pair above is unreachable, so EVERYTHING here is the live decision — `isTargetLockTriggered` (→ `target_hit`), the high-water mark, the break-even latch, the rung ladder and `latchTriggerPrice`."* **Lanes:** (a) xStock paper trades (engine, reads `atr_at_open` at `:4254`); (b) xStock RTB shadow trades in the VTS table (VTS runner, reads `atrAtOpen` at `:4032`/`:4841`) — 4,318–4,319 rows a week today, all on the floor. **Control for the trailing path:** xStock VTS-own trades already carry ATR (2,549–2,551 / 7 d, all positive) and already run `:392`; crypto paper is a thin control (12 closed + 3 open with `atr_at_open`). Step 2 states each change with `path:line` and tests it: (1) stop and target are decided by the state machine, not the floor pair — with break-even, trailing and moonbag OFF (KD-36) it must exit at the same stop and target levels the floor would (the B8.5k "exit-neutral" claim, re-proved for xStock at today's code); (2) the B-NEW-42b halt/split/ex-dividend wait (`isDiscontinuityActive`, inside `:392`) now applies; (3) the weekend freeze is a redundant second lock behind the weekend shutdown; (4) trailing-state initialisation and persistence now run; (5) the `ATR_FLOOR` warning lines stop for xStock. | **PASS:** unit tests with an xStock position carrying ATR, in each lane's caller mode, under the KD-36 settings: (1) the same stop and target exit prices and reasons as the floor on a table of crossing ticks; (2) the deferral engaging on a discontinuity tick; (4) state written; no break-even, trailing or moonbag action. Post-deploy, rows opened after the deploy instant: zero break-even/trailing/moonbag exit reasons on xStock paper and shadow closes, stop/target exits at the stored levels, and the `ATR_FLOOR` count for xStock in the error-stream logs falls to 0. **FAIL:** any exit behaviour change not on this list, or any stop/target exit at a price other than the floor's. |
| 6 | **The friction-divergence check sees xStock volatility.** The paper-only check at open (`server/services/friction-divergence-evaluator.ts:134-138`, fed at `active-execution-engine.ts:7863`) is blind for xStock today (ATR 0 → no volatility term); it gains the real value. Its re-anchor trigger is unchanged. | **PASS:** Step 2 states the expected effect at the paper/live gap measured at deploy (2026-12-04: paper ≈ $824 vs live ≈ $820, 0.5 %); post-deploy, the evaluator's stats show xStock evaluations with a non-zero volatility term; any re-anchor is reported with its trigger. **FAIL:** a re-anchor not explained by its stated trigger. Risk link `#692` (a downward re-anchor strands positions) named, not changed. |
| 7 | **The RTB geometry floor does not start rejecting.** The floor (`server/core/rtb/ready_to_buy_service.ts:2272-2283`, `passesGeometryFloor` → `rankRiskFloorPrice` `:289-292` → `computeRankRiskFloor` `:300-306`) is max(`min_atr_fraction_floor` × ATR, `min_abs_risk_fraction` × entry), read from `module_constants` (`rtb_ranking`, `getCachedNumberRequired`). Values read 2026-12-04 09:33:39Z (`dt-sql`): **`min_atr_fraction_floor` = 0.10, `min_abs_risk_fraction` = 0.0005** (wildcard rows, set 2026-06-30 by `p19-b7-1`). It gains a real xStock ATR. | **Pre-measured: 0 additional rejections.** Population: 7 d RTB-stage xStock rows in `signal_eval_archive` with entry and stop (11,162 rows, 377 symbols); ATR proxy = nearest non-shadow VTS xStock open, same symbol, within 2 h (4,112 rows / 351 symbols matched); positive control: the 1 row failing today's floor is detected; median stop distance 3.0 ATR. **PASS:** post-deploy xStock `GEO_DROP` count per 24 h within the pre-deploy range. **FAIL:** a rise traceable to the ATR term. |
---

## 3. What this batch does NOT do

- **No backfill of past trade rows.** The stored decision-time record (`signal_eval_provenance.ind_atr`) already holds the xStock ATR for past evaluations; the KD-164 retrospective backtest reads it there (KD-169). Rewriting closed trades is not needed and would blur which rows were carried at the time.
- **No change to break-even, trailing or moonbag settings** (KD-36), the reach gate, sizing, or `sizingContext` (the #581 boundary).
- **The TEC floor's CODE is unchanged; its REACH changes (r2).** The floor (P19-B6.5b) stays exactly as written, but xStock trades that now carry an ATR no longer reach it — they take the `:392` state machine (objective 5). Only a genuinely absent ATR reaches the floor after this batch. This is the batch's main behaviour change, stated here so no reader takes "floor unchanged" to mean "xStock exits unchanged".
- **The boundary in the record (Q3).** Rows opened before the deploy instant carry no ATR (or 0, from the old write); rows opened after it carry the real value. No backfill closes that gap, so any reader of `atr_at_open` or `atrAtOpen` must split at the deploy instant. Step 10 records the boundary at the System Impact Map's consumer line (`:782`).
- **No new ATR computation anywhere.** Every ATR written comes from a value the system already computes.

---

## 4. Architectural read (1.a) — System Impact Map and System Manual

| component | System Impact Map / System Manual today | what this batch changes |
|---|---|---|
| signal orchestrator | System Impact Map `:279` and System Manual `:422` document the B8.5l `sizingContext.atr` re-stamp and the gate's `marketContext?.atr ?? sizingContext.atr`; it does not say the RTB stamp reads only `sizingContext` | the stamp reads the same source as the gate; SIM `:279` and SysManual `:422` rewritten |
| active execution engine (open seam) | SIM `:143` (B8.2) covers the at-open stamps and the divergence evaluator; SIM `:782` lists `atr_at_open` as a consumer of `indicators.atr` "via sizingContext" | honest absence instead of 0; the consumer line corrected |
| RTB service | geometry floor and shadow writer read `meta.atr ?? meta.atrAtOpen` | gains a value; no code change expected |
| TEC | SysManual B-NEW-42b section (`:13295`+) — the discontinuity detector consumed at the stop-check site; P19-B6.5b floor | **both lanes** — xStock paper (engine) and xStock RTB shadow (VTS runner) — move from the floor to the `:392` state machine (objective 5); Step 2 writes it into both maps |
| friction-divergence evaluator | SIM `:143` | xStock gains a volatility term |
| exit-decision archiver | not in either map at the field level | `atr_at_exit` filled with a recorded source |
| VTS runner | its own xStock trades carry ATR (`vts-runner.ts:2643`); shadow defaults `?? 0` (`:1154`) and the TEC call sites read `trade.atrAtOpen ?? 0` (`:4032`, `:4841`) | Step 2 rules the three defaults under objective 2; the shadow lane's exit-path change is objective 5 lane (b) |

**Gap the read found (folded, disposition 1):** the crypto per-evaluation record does not hold ATR — `signal_eval_provenance.ind_atr` crypto, last 24 h: **28 of 94,907 rows** non-null (112 symbols). KD-165's "stored on every evaluation since 2026-06-01" holds for xStock, not crypto. It matters only for objective 4's source: Step 2 must name a crypto at-exit source that exists, rather than assume the stored evaluation.

---

## 5. Findings and dispositions

1. **xStock ATR dropped at the orchestrator stamp** — `DISPOSITION: folded into this batch` (objective 1, 3).
2. **The literal 0 written for an absent ATR** — record honesty, not a behaviour defect: the TEC reads 0 as "absent" and takes the governed floor (`44196761c`, P19-B6.5b). `DISPOSITION: folded into this batch` (objective 2).
3. **`atr_at_exit` never filled, any class** (0 of 3,497, 14 d; r1 read 3,494) — `DISPOSITION: folded into this batch` (objective 4; KD-165 names the exit record).
4. **Crypto per-evaluation ATR mostly absent** (28 of 94,907) — `DISPOSITION: folded into this batch` as a Step-2 source question for objective 4 only; no crypto capture change is in scope. If Step 2 finds it needs its own fix, it comes back to Kyle as a proposal, not a new row.
5. **Friction-divergence blind for xStock** — `DISPOSITION: folded into this batch` (objective 6, stated consumer).

Ledger check: `#556` (carry restore, CLOSED) and `#581` (shared `sizingContext.atr`, resolved by P19-B8.5l) are the prior issues; neither covers xStock's `marketContext` source. No open `RUNNING_ISSUES` entry duplicates this.

---

## 6. Fresh reader record

`REVIEWER: claim-only · "name the objects that settle the drop location; what other states are consistent" · 8 alternative states named (set earlier, lost later, zero at source, different signal object, other writer, other reader, measurement population) · re-derived y` — three ruled out at the ref with the citations in §1; "lost between stamp and engine" controlled by crypto's 74/74 but labelled `NOT RE-READ` for the xStock hops; the measurement population is §1's table (`closed_trades`, opened in the last 14 days, read by key, not a display field).

---

**r2:** no new reader round. The r2 changes fold Langston's send-back (`1578338936596471841`, B-1..B-4, Q1, Q3) and are re-read at `ffb9b61c2` by me; Langston is the second pass on them. `NOT RE-READ` (unchanged from r1, narrowed by Langston's re-read of `:2279`, `:2607`, `:7777`): the single `rtb_signals` metadata persist→rehydrate round trip for xStock; Step 2 traces it.

---

## 7. Staging reads (all `dt-sql`, read-only)

- `closed_trades` 14 d by class: keys `atr`, `atr_at_open` (scratchpad q3–q5).
- `signal_eval_provenance` 24 h: `count(ind_atr)`, `ind_atr > 0`, distinct symbols, by class.
- `exit_decision_archive` 14 d: `count(atr_at_exit)` by source × class; r2 split by writer — 3,211 vts-runner rows (`state_snapshot.atrAtOpen` present on all) and 286 engine rows (absent on all).
- `vts_open_trades` 7 d xStock: shadow vs non-shadow, `context->>'atrAtOpen'`.
- RTB floor replay: `signal_eval_archive` RTB-stage xStock 7 d joined to nearest non-shadow VTS open within 2 h (q13, q16).
- `module_constants` (r2, q24, 2026-12-04 09:33:39Z): `rtb_ranking` `min_atr_fraction_floor` = 0.10, `min_abs_risk_fraction` = 0.0005 (wildcard rows, updated 2026-06-30 by `p19-b7-1`).
- `portfolio_anchor_events`: auto re-anchors 2026-08-12 (30.76 bps) and 2026-11-20 (min-notional 4).
