# Decision pack — row 124b G4: which xStock filter rows should run, by mode or by engine state? (2026-12-06)

> KD-34 protocol (`1-system-manual/pm/DECISION_PROTOCOL.md`). Owner CC-C (ANALYST Claude, owner of `P19-B-DROUGHT-2`); deciders CC-C + Langston + Coltrane; PM Claude records. Returned to the group from Kyle by **KD-221** (Kyle 2026-12-06: "Stop bringing Kyle questions the record answers"). Evidence base: `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (r2.2 at `943c8a7d9`, freeze ref `2c07b205a`), re-read at `2ae6fd5c5`.
> Sibling packs, same date: `…_row124b-capture-scope.md` (§11), `…_row124b-xstock-live-paper-pin.md` (G4b), `…_row124b-recalibration-task.md` (G7). **The plain paragraph KD-221 asks for is §0 of THIS pack; the others point here.**

## 0. Where the xStock filters sit relative to the SQE and the VTS (plain, as KD-221 asks)

For xStock, every scanned pair goes through one evaluation, and that evaluation **is** the VTS. In order: the market-hours check; the global filter and the pattern filter, side by side (a pair is dropped only if BOTH fail); the MCE regime read; the family IMF (only for pairs that passed the global filter); the strategies; then the target, fill and net-EV checks; then the TCL checks. A pair that passes all of that is booked as a VTS trade. When active trading is on, that same signal is then also handed to the active engine, and only there do the SQE, the RTB pool, the one-best selection and the fill gates apply. **So the xStock filters sit BEFORE both the VTS and the SQE, and the SQE sits AFTER the VTS, on the active path only.** Crypto is built differently: the FX5 scanner picks its filter settings by whether active trading is on.

**Checked against Kyle's own picture (KD-221 asks it be checked against the record, not against him):**
1. *"The VTS has no filters beyond the net EV gate and trades everything."* — **Not so for xStock.** The VTS includes the pre-filters, the IMF, the strategies, the target/fill/net-EV checks and the TCL checks. Friday 12-04 15:00–16:00Z: 40,239 refusals at the strategy stage, 591 at the target/fill/net-EV stage, 527 at TCL, 70 admitted on 67 symbols (`signal_eval_archive`, xStock, that hour; pre-filter refusals are NOT recorded at all — that is §11(i)). "Trades everything" holds only in the sense that the VTS has no SQE, no RTB pool and no one-best pick. Crypto's VTS also reads its own `vts_*` filter rows. *(NOT RE-READ: the crypto VTS runtime itself.)*
2. *"The SQE applies to xStocks as to crypto."* — **True, on the active path.** Same orchestrator call; the SQE thresholds come from the same default row read (`active_quant`).
3. *"Settings are the thresholds in the database, a baseline set knowing it must be calibrated."* — **True, with four caveats:** the rows are unchanged since seeding (xStock 30 rows, last updated 06-10; crypto 28 rows, last updated 04-20); the code hard-codes WHICH rows are read (this pack, and G4b); some code defaults remain behind the rows (audit G2/G8); and the SQE floor that binds is read by the default path (audit F1).

## 1. The question
The xStock evaluation picks its pattern-filter row by **mode** (`paper` → `vts_pattern`, `live` → `active_pattern`), always reads the global filter from `active_quant`, and always reads the five family IMF rows from the `vts_*` set. Crypto picks every one of these by **engine state** (active trading on → `active_*`, off → `vts_*`). Should xStock be put on the same axis as crypto, and if so, before or after KD-184 registers the xStock baseline?

## 2. What was intended, when and why
- **2026-04-20, B63.3 (`1fa915054`):** crypto's engine-state axis — `isPassiveLearningMode ? 'vts_…' : 'active_…'` for quant, pattern, the five families and strong_trend (`fx5-scanner.ts:700-802` at `2ae6fd5c5`). Intent: VTS learns on wider rows while the engine is off; the engine trades on its own rows while it is on.
- **2026-05-11, B79.0m.b2 (`4c60d259e`):** the xStock pattern selector `mode === 'paper' ? 'vts_pattern' : 'active_pattern'` — written when **paper xStock meant VTS only**; there was no active xStock path. In that era mode and engine state coincided, so the selector was correct for its time. System Manual :12823-12824 records the family/pattern rows as seeded here, cloned from crypto.
- **2026-05-11, B79.0m.b (`914a25e05`):** xStock VTS wiring.
- **2026-05-12 (`e3e8492bf`):** `loadXstockFilterConfigs` with the hard-coded five `vts_*` family paths (`eval-cycle.ts:143-150`) and the `'paper'` pin at `scanner.ts:761` (G4b).
- **2026-06-15 onward, P19-B4a C2 (`d37e9cc9e`, `df00c27c8`, `b74526dc3`):** active xStock wired as a dispatch AFTER the VTS admission. **The P19-B4a pre-audit never addressed which filter rows the shared evaluation reads.** That is the gap: the axis was never re-decided when active xStock arrived.
- **Classification (rule 24):** outcome **3, legacy that no longer fits intent** — correct when written, overtaken by P19-B4a; not a defect in the original work.

## 3. What is built today (measured at `2ae6fd5c5` and on staging)

| item | xStock today | crypto today |
|---|---|---|
| global / quant row | always `active_quant` (`eval-cycle.ts:146`) | `vts_quant` if engine off, else `active_quant` (`fx5-scanner.ts:706-711, 748-751`) |
| pattern row | by MODE: paper → `vts_pattern`, live → `active_pattern` (`eval-cycle.ts:147`) | by ENGINE STATE (`fx5-scanner.ts:715`) |
| family IMF rows | always the five `vts_*` (`eval-cycle.ts:143`, and again `imf-evaluator.ts:62`) | by engine state (`fx5-scanner.ts:781`) |
| strong_trend global | none at the global stage | by engine state (`fx5-scanner.ts:802`) |
| IMF gate | only if the global filter passed (`eval-cycle.ts:~372`) | — |

**The rows hold different numbers** (audit §3.2, staging `screener_filters`), so any change of axis changes behaviour:
- `active_quant` min price 5.00, spread 3.00, depth 5,000 · `vts_pattern` min price 2.00, spread 3.00, history 14, depth 2,000, DI 3–100 · `active_pattern` 0.25, spread 1.00, depth 5,000, DI 5–100.
- Paper `active_trend`/`active_breakout`: spread 0.50, VN 0.826 · paper `vts_trend`/`vts_breakout`: 0.01, max price 10,000, spread 1.00, VN 0.95.
- Paper has no `active_strong_trend`; live has no `vts_strong_trend`.

**So the xStock active engine today trades signals admitted on the VTS's wider family rows and on the VTS pattern row.** The active rows that would narrow it exist and are unread.

## 4. What the plans say is coming
- **KD-184** registers the xStock calibration baseline per calibration step. Whatever rows run at registration become the baseline's epoch.
- **Row 99** (epoch discipline): any change to which rows run is an epoch boundary — never pool across it (`ADJUSTMENT_FRAMEWORK` epoch rule 7).
- The audit (r2.2 §13) recommended option A below, but as a read-only audit it did not weigh KD-213.

## 5. Options
| option | benefits | risks |
|---|---|---|
| **A — register the incumbent as it runs; correct the axis later as its own epoch reset** (the audit's recommendation) | no behaviour change before KD-184; the baseline describes what actually trades today | the baseline is registered on rows we already know are the wrong ones for the active engine, then has to be thrown away at the correction — two epochs where one would do; and KD-213 says fix it right first time |
| **B — put xStock on crypto's engine-state axis NOW, before KD-184 registers** (active trading on → `active_*`; off → `vts_*`; one selector for quant, pattern and families; one family list instead of two) | one axis across both classes; the baseline is registered ONCE on the right rows; the active rows that exist get read; removes the duplicate family list | behaviour moves (the active rows are tighter: price 5.00 vs 2.00, pattern spread 1.00 vs 3.00, family VN 0.826 vs 0.95) — fewer xStock VTS admissions while active trading is on, so the xStock VTS learning population narrows in that state, exactly as crypto's already does; needs a small batch and an epoch mark; **paper has no `active_strong_trend` row, and a missing family row is skipped silently** (`imf-evaluator.ts:126-138`: no row → `continue`), so under B the strong_trend family would drop out of the paper family IMF while active trading is on — B must seed that one row |
| **C — declare xStock has no active/VTS split; delete the unread `active_*` xStock rows** | smallest change; matches what runs | throws away the crypto parallel; the active engine keeps trading on the VTS's learning rows, which is the thing the split exists to prevent; a `G-row` removal under rule 18 for rows that are not legacy |
| **D — two lanes: the VTS keeps `vts_*`; the active dispatch applies the `active_*` rows as an extra gate before the SQE** | keeps the xStock VTS population wide in every state; the active engine still gets its own rows | a NEW design that crypto does not have — the two classes diverge in a new way; larger build; not what either class's original intent described |

## 6. Positions (each round recorded)
- **CC-C round 1 (2026-12-06):** **B.** The record answers the intent: crypto's B63.3 axis is the design, and xStock's mode selector is a correct-for-its-time choice that P19-B4a overtook without re-deciding (§2). A knowingly registers a baseline on the wrong rows and then resets it, which is the two-epoch cost KD-213 exists to stop. D is a new design nobody intended. C abandons the split. **The behaviour change is real and is the point** — it is an epoch boundary, so B must land BEFORE KD-184 registers the xStock baseline, with the epoch marked at its deploy. **One row must be seeded with it:** paper xStock `active_strong_trend`, which B would read and which does not exist (a missing family row is skipped silently, `imf-evaluator.ts:126-138`). Seed it with the live `active_strong_trend` values (LQ 33, VN 0.95, corr 0.92, DI 0–100, staging read 2026-12-06) — every other xStock `active_*` row already holds the same values in paper and live (e.g. `active_trend` LQ 38 / VN 0.826 / DI 10–100 in both), so that is the record's own pattern, not a new number. **Home (§9.4 disposition 2):** fold into `P19-B-DROUGHT-2`, an agreed batch, as its axis item — no new batch. *(NOT RE-READ: the crypto VTS runtime path beyond `fx5-scanner.ts:695-815`.)*
- REVIEWER: claim-only · xStock gate order (SQE not in the xStock VTS; dispatch after admission, then the SQE; pre-filters → IMF before strategies) · no contradiction; two nuances added (IMF conditional on the global filter; the dispatch is not conditional on the trade id) · re-derived y (the IMF condition, at `2ae6fd5c5`).
- *(Langston round 1 — pending.)*
- *(Coltrane round 1 — pending.)*
