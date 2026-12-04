# B-XSTOCK-ATR-RECORD — SCOPE

change-class: architecture
owner: CC-C (ANALYST Claude) · plan: `SPRINT_TO_LIVE_PLAN.md` row 196a · decisions: KD-105 (placement), KD-161 (moved ahead of the ATR-dependent xStock evidence), KD-165 (widened from capture to routing), KD-169 (before the FORWARD study counts; the KD-164 backtest does not wait) — `1-system-manual/pm/DECISIONS.md` · status: STEP 1 of 11
facts cited at: `origin/migration/aws-supabase` = `1c1ba13135fb795962c875553f8d62acc52a29e1` (re-checked at `7c61c83e7`: no change under `server/` or to the plan, System Manual or System Impact Map between the two); staging reads 2026-12-04 08:50–10:10Z via `dt-sql` (queries in §7).

**Why architecture:** it changes what the signal orchestrator carries into the RTB queue and onto the paper position, and through that the TEC exit path for xStock paper trades (core engine paths). The governance checker grades this class's full document set.

---

## 0. What the batch is for (plain language)

The system works out an ATR (the volatility measure) for every xStock it evaluates, and keeps it in the stored evaluation record. But on the way to the paper trade it is dropped, so every xStock paper trade is saved with no ATR, while crypto trades keep theirs. The VTS's own xStock trades keep it; the shadow trades the RTB writes into the VTS table do not. The exit record has a slot for ATR and nothing fills it, for any class.

Kyle's reason (KD-165): break-even and trailing are off today (KD-36), but if they are turned back on, each trade must already carry its own ATR, because the TEC reads only the trade's value. And the ATR should be recorded with each trade and each exit, for calibration.

**Finished outcome:** every new xStock paper trade and RTB shadow trade carries the same decision-time ATR the system used to judge it; every exit record carries an ATR with its source; and the one TEC behaviour change this causes for xStock paper trades (the B-NEW-42b halt/split/ex-dividend wait) is stated, tested and confirmed intended.

---

## 1. The defect — measured, located, and its history

**Measured (staging, `closed_trades` opened in the last 14 days; rows are written at open):**
| class | rows | carry an ATR | `atr_at_open` |
|---|---|---|---|
| crypto | 74 | 74 / 74 (key `atr`) | 12 / 74 present, all positive (key first written 11-21) |
| xStock | 261 | **0 / 261** | 35 / 261 present, **every one the literal number 0** |

**Control (the ATR exists upstream):** `signal_eval_provenance.ind_atr`, last 24 h — xStock **661,926 / 661,926 rows positive, 456 symbols**. So xStock ATR is computed and stored at every evaluation.

**Where it is dropped (rule-24 outcome 1, real defect):**
- `server/services/signal-orchestrator.ts:1725` stamps `atr: sizingContext.atr` into the SQE signal metadata that is queued to the RTB. For xStock `sizingContext.atr` is unset; the per-symbol `marketContext.atr` holds the value.
- The same file already reads the right fallback twice: `:1445` `atrAtOpen: marketContext?.atr ?? sizingContext.atr ?? null`, and the reach gate (B-ENTRY-GATE P8) reads `marketContext?.atr ?? sizingContext.atr`. The comment above `:1725` records the gap itself (Langston inc-B Step-4 C-2).
- The metadata is spread onto the position; the engine writes `atr_at_open: metadata.atr ?? 0` at `active-execution-engine.ts:7777` — hence a literal 0.

**History (the provenance read, 1.b):**
- `0fcd19b14` (2026-04-23) *"B65.2: Functional trailing exits — engaged in VTS + paper, Phase-11 TEC deleted"* — created the at-open ATR snapshot and the `?? 0` engine stamp. Intent: every trade carries its own ATR for the break-even lock and trailing.
- `44196761c` (2026-07-22) *"P19-B8.5e Step-3 BLOCKER: … ATR-zero is a GOVERNED floor (B6.5b), not a fresh defect"* — found `atr_at_open` = 0 on 15/15 live positions and ruled it outcome 2: the TEC's hard stop/target floor (`tec-evaluator.ts:355-378`, P19-B6.5b) deliberately covers a missing ATR, so the position still closes; whether to carry ATR was a scope call.
- `43616e4a0` (2026-07-25) *"P19-B8.5k Step-3: restore the ATR carry + neutrality test + pre-audit (B-ATR-RESTORE)"* → `4dc65b8f2` (same day) *"P19-B8.5k rollback: revert the atr carry — sizingContext.atr is a shared value (#581)"* → `adf1002b1` (2026-07-27) *"P19-B8.5l Step-3: fix the shared-atr source + re-enable the carry (#581)"*. B8.5l fixed the cross-symbol leak by re-stamping `sizingContext.atr` per pattern symbol; it did not cover xStock, whose ATR sits on `marketContext` (System Manual `:279`).
- KD-165 (2026-12-03) is Kyle's answer to the scope call `44196761c` left open: carry it.

**Candidate fix (Step 2 confirms):** read `marketContext?.atr ?? sizingContext.atr` at the `:1725` stamp, matching `:1445` and the gate. It leaves `sizingContext` untouched, which keeps the #581 rollback reason satisfied (no shared-value write).

**Alternatives the fresh reader raised, re-derived at the ref (§6):**
- *ATR set on `sizingContext` before `:1725`:* every `sizingContext.atr =` write in `signal-orchestrator.ts` is at `:2647` (pattern pass) and `:3050` (quant pass), both inside the crypto `evaluateSymbol` flow; the xStock dispatch (`asset_classes/xstock_spot/active-dispatch.ts:283-293`) builds `sizingContext` with no `atr` and puts the value on `marketContext` (`:294`). Ruled out.
- *ATR zero at source:* the dispatched value is `mceContext.indicators?.atr` (`eval-cycle.ts:1438`); the stored evaluation record takes `detectIndicators.atr` (`:627-629`), a spread copy of the same `mceContext.indicators` (`:425`). The stored value is positive on 661,926 of 661,926 xStock rows. Ruled out.
- *Another writer of `atr_at_open`:* `storage.ts:3563` copies `atr_at_open` from the pending position's metadata onto the closed row when a maker order never fills — a copy, not a source. Ruled out as an origin.
- *Lost between the stamp and the engine (RTB persistence, promotion hand-off):* crypto signals take the same RTB-to-engine path and arrive with `atr` on 74 of 74 trades, so the path keeps the key. Not traced hop by hop for xStock — `NOT RE-READ`; Step 2 traces it before the fix is fixed.

---

## 2. Objectives

| # | objective | PROOF (PASS / FAIL) |
|---|---|---|
| 1 | **Paper trade carries the decision-time ATR.** Every xStock paper position opened after deploy carries the same ATR the orchestrator used for that signal; crypto unchanged. | **PASS:** `dt-sql` on `closed_trades` + `active_open_positions` opened after the deploy instant: xStock `metadata.atr > 0` and `atr_at_open > 0` on every row, or a named reason on each row that lacks it; crypto stays 100 % (control). A spot check of 5 xStock rows matches `signal_eval_provenance.ind_atr` for the same symbol at the decision time within one evaluation. **FAIL:** any xStock row with no ATR and no reason, or a crypto row losing it. |
| 2 | **No fabricated zero in the record.** An absent ATR is stored as absent, not as the number 0. The TEC's floor behaviour for a missing ATR (P19-B6.5b) is unchanged. | **PASS:** the diff removes the `?? 0` at the open stamp (Step 2 names every `?? 0` on the ATR path and rules each); a unit test opens a position with no ATR and shows the stored field absent AND the TEC still taking the floor path; post-deploy `dt-sql` finds zero rows with `atr_at_open` = 0. **FAIL:** a 0 written for an absent value, or the floor path changed. |
| 3 | **RTB shadow trade carries it.** The shadow trades the RTB writes into the VTS table (`ready_to_buy_service.ts:2607`) get the same ATR. | **PASS:** `dt-sql` on `vts_open_trades` shadow xStock rows opened after deploy: `context.atrAtOpen > 0` on every row or a reason. Pre-deploy baseline (`vts_open_trades`, opened in the 7 d to 2026-12-04 ~09:00Z): xStock shadow **4,319 rows / 361 symbols, every one `atrAtOpen` = 0** (present, zero); xStock non-shadow 2,551 / 2,551 positive; control — crypto shadow 306 / 306 positive, so the shadow writer carries ATR when it is handed one. **FAIL:** a shadow row still without ATR and no reason. |
| 4 | **Exit record carries ATR, with its source.** Both writers of the exit record (`active-execution-engine.ts:5363`, `vts-runner.ts:3373`) fill `atr_at_exit`, from a source Step 2 names (no new ATR computation), with that source recorded. | **PASS:** `dt-sql` on `exit_decision_archive` after deploy: `atr_at_exit` non-null on all four source × class cells, or a named reason; the source is recorded. Pre-deploy baseline (14 d): **0 of 3,494** rows filled, every source and class. **FAIL:** a cell still empty with no reason, or a re-implemented ATR. |
| 5 | **The TEC exit-path change is stated and confirmed intended.** With ATR present, xStock paper trades take the TEC's designed path, as crypto already does. Step 2 states each change with `path:line` and tests it: (a) the B-NEW-42b halt/split/ex-dividend wait (`priceLevelChecksDeferred`) now applies — the material change (KD-165, PM provenance read); (b) the weekend freeze is a redundant second lock behind the weekend shutdown; (c) trailing-state initialisation and persistence now run for xStock; (d) the `ATR_FLOOR` warning lines stop for xStock. Break-even, trailing and moonbag stay OFF (KD-36). | **PASS:** unit tests with an xStock position carrying ATR show (a) the deferral engaging on a discontinuity tick and (c) state written, with no break-even, trailing or moonbag action under the KD-36 settings; post-deploy, zero break-even/trailing/moonbag exit reasons on xStock paper closes, and the `ATR_FLOOR` count for xStock in the error-stream logs falls to 0 for positions opened after deploy. **FAIL:** any exit behaviour change not on this list. |
| 6 | **The friction-divergence check sees xStock volatility.** The paper-only check at open (`friction-divergence-evaluator.ts:134-138`) is blind for xStock today (ATR 0 → no volatility term); it gains the real value. Its re-anchor trigger is unchanged. | **PASS:** Step 2 states the expected effect at the paper/live gap measured at deploy (2026-12-04: paper ≈ $824 vs live ≈ $820, 0.5 %); post-deploy, the evaluator's stats show xStock evaluations with a non-zero volatility term; any re-anchor is reported with its trigger. **FAIL:** a re-anchor not explained by its stated trigger. Risk link `#692` (a downward re-anchor strands positions) named, not changed. |
| 7 | **The RTB geometry floor does not start rejecting.** The floor (`ready_to_buy_service.ts:2272-2283`, max(0.10 × ATR, 0.05 % of entry)) gains a real xStock ATR. | **Pre-measured: 0 additional rejections.** Population: 7 d RTB-stage xStock rows in `signal_eval_archive` with entry and stop (11,162 rows, 377 symbols); ATR proxy = nearest non-shadow VTS xStock open, same symbol, within 2 h (4,112 rows / 351 symbols matched); positive control: the 1 row failing today's floor is detected; median stop distance 3.0 ATR. **PASS:** post-deploy xStock `GEO_DROP` count per 24 h within the pre-deploy range. **FAIL:** a rise traceable to the ATR term. |

---

## 3. What this batch does NOT do

- **No backfill of past trade rows.** The stored decision-time record (`signal_eval_provenance.ind_atr`) already holds the xStock ATR for past evaluations; the KD-164 retrospective backtest reads it there (KD-169). Rewriting closed trades is not needed and would blur which rows were carried at the time.
- **No change to break-even, trailing or moonbag settings** (KD-36), the TEC floor (P19-B6.5b), the reach gate, sizing, or `sizingContext` (the #581 boundary).
- **No new ATR computation anywhere.** Every ATR written comes from a value the system already computes.

---

## 4. Architectural read (1.a) — System Impact Map and System Manual

| component | System Impact Map / System Manual today | what this batch changes |
|---|---|---|
| signal orchestrator | SysManual `:279` documents the B8.5l `sizingContext.atr` re-stamp and the gate's `marketContext?.atr ?? sizingContext.atr`; it does not say the RTB stamp reads only `sizingContext` | the stamp reads the same source as the gate; SysManual `:279` rewritten |
| active execution engine (open seam) | SIM `:143` (B8.2) covers the at-open stamps and the divergence evaluator; SysManual `:782` lists `atr_at_open` as a consumer of `indicators.atr` "via sizingContext" | honest absence instead of 0; the consumer line corrected |
| RTB service | geometry floor and shadow writer read `meta.atr ?? meta.atrAtOpen` | gains a value; no code change expected |
| TEC | SysManual B-NEW-42b section (`:13295`+) — the discontinuity detector consumed at the stop-check site; P19-B6.5b floor | xStock paper trades now reach the deferral and trailing-state paths; Step 2 writes it into both maps |
| friction-divergence evaluator | SIM `:143` | xStock gains a volatility term |
| exit-decision archiver | not in either map at the field level | `atr_at_exit` filled with a recorded source |
| VTS runner | its own xStock trades carry ATR (`vts-runner.ts:2643`); shadow defaults `?? 0` (`:1154`) | Step 2 rules the `:1154` default under objective 2 |

**Gap the read found (folded, disposition 1):** the crypto per-evaluation record does not hold ATR — `signal_eval_provenance.ind_atr` crypto, last 24 h: **28 of 94,907 rows** non-null (112 symbols). KD-165's "stored on every evaluation since 2026-06-01" holds for xStock, not crypto. It matters only for objective 4's source: Step 2 must name a crypto at-exit source that exists, rather than assume the stored evaluation.

---

## 5. Findings and dispositions

1. **xStock ATR dropped at the orchestrator stamp** — `DISPOSITION: folded into this batch` (objective 1, 3).
2. **The literal 0 written for an absent ATR** — record honesty, not a behaviour defect: the TEC reads 0 as "absent" and takes the governed floor (`44196761c`, P19-B6.5b). `DISPOSITION: folded into this batch` (objective 2).
3. **`atr_at_exit` never filled, any class** (0 of 3,494, 14 d) — `DISPOSITION: folded into this batch` (objective 4; KD-165 names the exit record).
4. **Crypto per-evaluation ATR mostly absent** (28 of 94,907) — `DISPOSITION: folded into this batch` as a Step-2 source question for objective 4 only; no crypto capture change is in scope. If Step 2 finds it needs its own fix, it comes back to Kyle as a proposal, not a new row.
5. **Friction-divergence blind for xStock** — `DISPOSITION: folded into this batch` (objective 6, stated consumer).

Ledger check: `#556` (carry restore, CLOSED) and `#581` (shared `sizingContext.atr`, resolved by P19-B8.5l) are the prior issues; neither covers xStock's `marketContext` source. No open `RUNNING_ISSUES` entry duplicates this.

---

## 6. Fresh reader record

`REVIEWER: claim-only · "name the objects that settle the drop location; what other states are consistent" · 8 alternative states named (set earlier, lost later, zero at source, different signal object, other writer, other reader, measurement population) · re-derived y` — three ruled out at the ref with the citations in §1; "lost between stamp and engine" controlled by crypto's 74/74 but labelled `NOT RE-READ` for the xStock hops; the measurement population is §1's table (`closed_trades`, opened in the last 14 days, read by key, not a display field).

---

## 7. Staging reads (all `dt-sql`, read-only)

- `closed_trades` 14 d by class: keys `atr`, `atr_at_open` (scratchpad q3–q5).
- `signal_eval_provenance` 24 h: `count(ind_atr)`, `ind_atr > 0`, distinct symbols, by class.
- `exit_decision_archive` 14 d: `count(atr_at_exit)` by source × class.
- `vts_open_trades` 7 d xStock: shadow vs non-shadow, `context->>'atrAtOpen'`.
- RTB floor replay: `signal_eval_archive` RTB-stage xStock 7 d joined to nearest non-shadow VTS open within 2 h (q13, q16).
- `portfolio_anchor_events`: auto re-anchors 2026-08-12 (30.76 bps) and 2026-11-20 (min-notional 4).
