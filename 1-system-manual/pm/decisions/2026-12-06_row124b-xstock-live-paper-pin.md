# Decision pack — row 124b G4b: the two places xStock is pinned to 'paper' (2026-12-06)

> KD-34 protocol (`1-system-manual/pm/DECISION_PROTOCOL.md`). Owner CC-C (ANALYST Claude, owner of `P19-B-DROUGHT-2`); deciders CC-C + Langston + Coltrane; PM Claude records. Returned to the group by **KD-221**. Evidence: `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (r2.2, `943c8a7d9`), re-read at `2ae6fd5c5`.
> **Where the xStock filters sit relative to the SQE and the VTS:** §0 of `2026-12-06_row124b-xstock-filter-axis.md`.
> ⚠️ **Protocol §5 flag:** this touches **live mode** (Phase 21 go-live). The group can settle the fix; if the group's answer is "leave it until Phase 21", that timing is a go-live matter and goes to Kyle.

## 1. The question
The xStock scanner calls the shared evaluation with a hard-coded `'paper'` at two sites. In live mode, xStock would therefore read the **paper** filter rows. Fix it now, or leave it for Phase 21?

## 2. What was intended, when and why
- **2026-05-12 (`e3e8492bf`):** `scanner.ts:761` — `loadXstockFilterConfigs('paper')`. Written when xStock had no live path at all; paper was the only mode that could run.
- **2026-05-18, B-PHASE-A2 (`2a9341b87`):** `scanner.ts:948` — the evaluation call passes `'paper'` as its mode argument. Same era, same reason.
- **Classification (rule 24):** outcome **3, legacy that no longer fits intent.** Phase 21 intends xStock live mode on live rows (the 15 live xStock rows exist; 13 carry a filter path). Nothing in the record intends live xStock to run on paper rows.

## 3. What is built today (measured at `2ae6fd5c5`)
- `server/asset_classes/xstock_spot/scanner.ts:761` — `const cycleConfigs = await loadXstockFilterConfigs('paper');`
- `server/asset_classes/xstock_spot/scanner.ts:948` — `symbol, ohlc, price, volume24hUSD, 'paper',` (the mode argument to the evaluation).
- `eval-cycle.ts:146-148` reads `active_quant` and the pattern row for the mode it is handed — so with the pin, a live xStock cycle reads paper rows for every filter.
- **The live rows are unreachable today:** 15 live xStock rows, 13 with a path. **Live has no `vts_strong_trend` row** (paper has no `active_strong_trend`) — audit §3.2.
- **Silent failure (audit F7):** each row read ends in `.catch(() => null)` (`eval-cycle.ts:146,148`), so a missing or failing row becomes "no filter" without a message. This contradicts B54's "DB is sole authority — missing row = critical config error" that crypto follows (`fx5-scanner.ts:722`).
- **Today's effect: none** — xStock trades only in paper mode. The defect is latent until live mode.

## 4. What the plans say is coming
- Phase 21 (live mode) is the run order's last stage (`POST_AUDIT_ROADMAP` §2). Nothing in `SPRINT_TO_LIVE_PLAN` or `MASTER_PLAN` names these two sites.
- The axis decision (G4, sibling pack) changes the same function; if B is chosen there, these two sites are passed the real mode in the same edit.

## 5. Options
| option | benefits | risks |
|---|---|---|
| **A — fix now: pass the real mode at both sites, in the same edit as G4; turn the two silent `.catch(() => null)` into a loud refusal like crypto's B54** | no latent live defect waits for Phase 21; one edit with G4; a missing row becomes visible instead of silently removing a filter | none in paper (the value passed stays `'paper'` while paper is the mode); the loud refusal must be checked against the rows each mode will read, so it fires only on a real gap — see §6 for the one gap per mode |
| **B — leave it for Phase 21, with a named home there** | no change now | a known live-mode defect sits in code for months, against rule 18's "never leave legacy lingering" and KD-213; and the silent catch stays |

## 6. Positions (each round recorded)
- **CC-C round 1 (2026-12-06):** **A, folded into `P19-B-DROUGHT-2` with G4 (§9.4 disposition 2).** The two sites change together and in the same function G4 changes; the silent catch is the same class of fault crypto already fixed in B54. Because A changes nothing in paper, the go-live question in the header does not arise — **it reaches Kyle only if the group chooses B.** **The strong_trend row gap, per mode:** the family IMF reads a strong_trend FAMILY row, and a missing family row is skipped silently (`imf-evaluator.ts:126-138`). Live has no `vts_strong_trend`; paper has no `active_strong_trend`. Under G4 option B the paper gap is seeded in that batch (G4 pack §6); the live `vts_strong_trend` gap is read only in live mode with active trading off, so seed it with the paper `vts_strong_trend` values (LQ 33, VN 0.98, corr 0.92, DI 0–100) in the same edit — paper and live already mirror each other on every other xStock row — so that the loud refusal never fires on a known hole.
- **Coltrane round 1 (2026-12-06T13:48Z): PROCEED with A**, folded with G4. Resolve the xStock mode once and pass it to both the bundle loader and the pair evaluator (`scanner.ts:761`, `:948`, `:1173`; `active-dispatch.ts:173`, `:188` — the scanner is a singleton and active dispatch uses the paper context today). Exercise live mode in the scanner test; live activation stays Phase 21. **The refusal is per lane, for the cycle:** a pattern-row failure disables pattern for every pair that cycle; a family-row failure disables that family; a quant-global failure disables every quant family; refuse the whole cycle only if the mode is unknown or no lane has config. One diagnostic per failed row (mode, filter path, absent vs threw); the cycle bundle is authoritative. Seed live `vts_strong_trend` as a **provisional** seed, recording the four copied thresholds explicitly (paper and live differ on other fields, audit `:82-100`). If G4 picks paper `active_strong_trend`, that row needs its own explicit disposition. **Acceptance:** distinct paper and live fixtures; restore each pin separately to prove each is caught; inject both failure types (absent, threw).
- *(Langston round 1 — in progress, invoked 2026-12-06T13:50:58Z.)*
