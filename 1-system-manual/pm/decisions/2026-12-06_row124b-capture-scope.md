# Decision pack — row 124b §11: what the capture records, and its cost (2026-12-06)

> KD-34 protocol (`1-system-manual/pm/DECISION_PROTOCOL.md`). Owner CC-C (ANALYST Claude, owner of `P19-B-DROUGHT-2`); deciders CC-C + Langston + Coltrane; PM Claude records. Returned to the group by **KD-221**. Evidence: `Claude Comms and Packages/Scope Files/P19_B_DROUGHT_2_ROW124B_READONLY_AUDIT.md` (r2.2, `943c8a7d9`) §5, §6, §11, §12, re-read at `2ae6fd5c5`.
> **Where the xStock filters sit relative to the SQE and the VTS:** §0 of `2026-12-06_row124b-xstock-filter-axis.md`.
> ⚠️ **Protocol §5 flag:** storage is money. The group settles WHAT is captured; **if the measured bytes need a storage tier we do not already pay for, that part goes to Kyle** with the measured number.

## 1. The question
The audit (§11) found three gaps in what the active path records about a decision. Which of them does `P19-B-DROUGHT-2` build, in what order, and keyed how?

## 2. What was intended, when and why
- **Row 124b's purpose** (`SPRINT_TO_LIVE_PLAN` row 124b; KD-184): register the incumbent filter thresholds per class and mode as the calibration baseline, then calibrate them on evidence. Calibration needs the refusals as well as the passes — a threshold cannot be tuned on the trades it let through alone.
- **am.5 (the batch's own amendment):** the xStock pre-filter refusal record is a known build and **must land before KD-184 registers the xStock baseline** — otherwise the baseline is registered with no record of what it refused.
- **am.6:** capture is active-path only (`!isPassiveLearning`) and outcome-neutral — it records, it never changes a verdict.
- **am.10:** logs are not a source; the four uncaptured crypto refusal branches belong with (i).
- **KD-186 r4 line 73:** *"Share the decision ID across the xStock pre-filter hooks, the 112–113 market data and row 152's refusal record."* Rows 112–113 and 152 share whatever id this batch mints.

## 3. What is built today (measured, audit §5–§6, §8)
| record | today |
|---|---|
| crypto pre-filter refusals (label, observed, threshold) | written to `signal_eval_archive`, 11 of 15 refusing branches; **~78,465 rows in the audit's one-hour window**; 15 days hot |
| the 4 other crypto branches (stablecoin `market-scanner.ts:824`, `:1011`; history `:889`, `:1052`) | **not written** |
| xStock pre-filter refusals | **not written at all** — no stage exists in the archive |
| inputs not evaluated after a crypto refusal (price, spread after a volume refusal) | not written; already in memory at the call site (`market-scanner.ts:779-792`) |
| passes not taken: the pre-filter inputs, the profile applied, the DBS on an admitted row | not written; ~100 crypto + ~55 xStock admitted rows per hour (§6) |
| any id before `rtb_price` | **none** (§8); the only id mint is `generateSignalId`, one production call site, `signal-orchestrator.ts:945`, at SQE birth |

## 4. What the plans say is coming
- KD-184 registers the xStock baseline per calibration step — (i) must be in place first (am.5).
- The axis change (G4 pack, option B) is an epoch boundary; (i) landing in the same batch means the first xStock epoch on the decided rows is also the first with a refusal record.
- Rows 112–113 (market data) and 152 (fill-stage refusals) join on the same id.
- Row 124c (news / on-chain) is separate and is not part of this decision.

## 5. Options
| option | benefits | risks |
|---|---|---|
| **A — (i) only, first; (ii) and (iii) later** | smallest first step; meets am.5 | (ii)/(iii) cost the same edit-site twice; the calibration population is incomplete for the passes (no profile or DBS on a pass) |
| **B — (i) mandatory and first; (ii) and (iii) ride with it if the dry-run hour shows their bytes fit the storage we already pay for; otherwise that part goes to Kyle with the number** | one edit per site; the baseline has refusals AND the inputs on passes; the money question goes to Kyle only if it is real, with a measured figure | needs one dry-run hour on staging at Step 2 before (ii)/(iii) are committed |
| **C — all three unconditionally** | complete record | commits to an unmeasured cost — ~78,500 extra-keyed rows an hour on the hot table |

**The id, for all options (audit §12, Langston gate 2 PROCEED):** an **evaluation id** minted per pair × cycle at batch assembly (`collectAdaptiveBatch`, `market-scanner.ts:497`) and threaded into both crypto loops, with the **lane as a field** on each record (the record key is evaluation id + lane; the family and strong_trend lanes stamp their lane when they consume it downstream). xStock mints the same at its own cycle entry (the site is named at Step 2; NOT RE-READ). SQE birth keeps minting its attempt id and carries the evaluation id as its parent. This is the only key that reaches the 99.9% of the population that never reaches SQE birth, and the only one that also covers the VTS lanes. Its exact field name and the attempt-id grain are settled at row 152's Step 2 with OLD Claude.

## 6. Positions (each round recorded)
- **CC-C round 1 (2026-12-06):** **B, inside `P19-B-DROUGHT-2` (§9.4 disposition 1 — the batch depends on it; am.5 already placed (i) here).** Order: (i) and the evaluation id land with the G4 axis change, before KD-184 registers. (ii) and (iii) are sized at Step 2 by one dry-run hour on staging (rows × keys × measured bytes per key, per class) and ride with (i) if they fit the existing storage; if not, that part — and only that part — goes to Kyle with the measured number (protocol §5). History is not a free key in (ii) (an N+1 read on ~78,500 refusals an hour) and is priced separately at the dry run or not captured. *(NOT RE-READ: the hot/cold retention split behind "15 days hot" vs the System Manual's "~90 days" — audit G1.)*
- **Coltrane round 1 (2026-12-06T13:48Z): CHANGES; supports B, disposition 1.** (i) lands before KD-184 registers the xStock baseline; (iii) gets first claim on the remaining storage budget; (ii) qualifies independently. **Name the byte ceiling in Step 2:** the lower of verified paid DB capacity and the configured DB warning line, minus projected peak usage with (i), committed growth and a sweep-lag reserve (`STORAGE_POLICY.md:46`, `:70`). **Measure** incremental bytes including indexes and TOAST, on the same input hour during active xStock trading; project over the 15-day hot window plus sweep lag; price warm and cold growth. Over budget ⇒ narrow or defer, or send Kyle the measured increment. **Count the eligible rows:** 30,928 of the 78,465 are quant `low_volume`; name any other labels before sizing (ii); mark skipped checks as unevaluated; no history lookup. (iii) stamps on the admitted attempt. **Identity:** xStock mints at the per-symbol loop entry, `scanner.ts:909`, ahead of early exits; carry the evaluation id and lane through rows 112–113; the evaluation id is the parent of each SQE attempt; prove one pair can refuse in one lane and produce two attempts in another. Gate xStock hook writes on engine and xStock-class activation (`active-dispatch.ts:173-185`).
- *(Langston round 1 — pending.)*
