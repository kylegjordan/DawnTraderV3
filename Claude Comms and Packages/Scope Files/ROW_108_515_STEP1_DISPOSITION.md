# Row 108 (#515) — STEP 1: DISPOSITION PROPOSAL r1 (CC-B, 2026-12-23)

**change-class: non_architecture** (only if Langston rules any work survives; the proposal is no work)

**Plan row:** `SPRINT_TO_LIVE_PLAN.md:465`, row 108, *"#515 — batch named at Step 1 … remaining learning columns on the active path"* · **issue:** `#515` (`RUNNING_ISSUES.md:371`) · **owner:** CC-B · **reviewer:** Langston · **PM routing:** PM check 2026-12-23 19:21Z (Step 1 offline, name the batch there).
**Read at:** `origin/migration/aws-supabase` = `fbe7fcb30`. Offline: no staging read.

---

## 1. THE FINDING: #515's PREMISE WAS DELIVERED FIVE MONTHS AGO

#515 (opened 2026-07-16) lists four column families the active path did not capture: (a) entry liquidity at open, (b) the pair-vs-global friction split, (c) pair and global DBS, (d) global regime.
**All four are stamped on the active path today**, at signal build, by P19-B8.10's genesis capture (`8b13fe0b8`, 2026-07-18 — two days after #515 was filed, by the same owner, and #515 was never updated):

| family | active-path write (`signal-orchestrator.ts`) | VTS counterpart |
|---|---|---|
| (a) entry liquidity | `:1612-1619` — xStock carried ask-side depth first (#561, `82211df87`), else FX5 24 h volume | `vts-runner.ts:2632-2635`; `xstock_spot/eval-cycle.ts:1304-1305` |
| (b) friction split | `:1590-1595` (`pairFriction`, `globalFriction`) | `vts-runner.ts:2647-2655`; `eval-cycle.ts:1294` |
| (c) pair + global DBS | `:1584-1585`, `:1596-1599` | `vts-runner.ts:2656-2660`; `eval-cycle.ts:1295-1296` |
| (d) global regime | `:1586-1589` | `vts-runner.ts:2644-2646`; `eval-cycle.ts:1293` |

They ride the signal metadata into `closed_trades.metadata` and `active_open_positions.metadata` (`active-execution-engine.ts:8764-8765`, `:8872-8873`). **Live proof:** `P19_B8_10_COMPLETION_REPORT.md` OBJ-4, *"YES — live-proven"* on the first post-deploy queued signal; the open-row leg confirmed under `#536` (`RUNNING_ISSUES.md:354`, closed 2026-10-07).
**#515's rider is discharged too:** the m5e file it named is gone from the source tree; it was removed by `4b6845363` (B-SIZING-DEC-RESTORE 2d, 2026-09-29) and archived as `1-system-manual/_archive/deleted-code/m5e-validation-harness.ts.20260929-B-SIZING-DEC-RESTORE-2d.removed`. #515 had the basename wrong (`m5e-validation-service.ts`); the file it meant was the harness (Langston, `1585404769973833800`).

## 2. WHAT IS LEFT, AND WHERE EACH PIECE ALREADY LIVES

| residual | evidence | existing home |
|---|---|---|
| The paper **Open Trades** table reads `row.volume24h` and labels it `volume_qty`, so xStock open rows cannot show order-book depth; the closed adapter reads the metadata keys | `client/src/lib/paper-trade-adapter.ts:263-264` vs `:354-356` | **row 97 (`#561`, Infra Claude)** — this is #561's own content (`RUNNING_ISSUES.md:195`; #561 is two entries on one number, `:195` and `:197`, and `:195`'s HOME line is stale, so row 97 Step 1 restates it) |
| `globalRegime` absent on part of the paper positions (rate owed at row 123 P7; the 2026-07-30 figures are superseded by #624's own 2026-07-31 correction and are not quoted) | `#624` | **row 123 (B-PROVENANCE-LOSS-CENSUS)**, which already folds #624. ★ **Lead for it:** paper reads `getDominantRegimeForClass` (`:1587`, swallowed to absent when the class is idle, `:1589`), while xStock VTS deliberately reads the last-known `getCurrentRegime` because *"a null-when-idle source would stamp undefined on the very field we are fixing"* (`eval-cycle.ts:1290-1293`). The two lanes chose different sources for the same field. Handed to row 123 as a lead, not a verdict; Langston files it as evidence for `#624` option (c) |
| Paper stamps at signal build; VTS stamps at trade open | `:1579-1624` vs the VTS open sites above | **by design, but entry liquidity needs its instant named:** P19-B8.10 named it *"genesis capture"* (`8b13fe0b8` subject). Friction, DBS and regime belong at the decision. Entry liquidity is depth or volume at genesis, not at fill, so it is not the same instant as the VTS open stamp. **Row 123's Step 10 writes the System Manual note naming the instant per field** (disposition 2: added to row 123) |
| The header comment at `paper-trade-adapter.ts:18-19` still says these are not captured, though both adapters already read them from metadata (`:254-260` open, `:340-346` closed) | — | rides row 97 with the adapter fix |

## 3. PROPOSED DISPOSITION

**§9.4 disposition 5 — NO WORK, WITHDRAWN**, citing `8b13fe0b8` and `P19_B8_10_COMPLETION_REPORT.md` OBJ-4 (delivery), `#536` (open-row confirmation) and `4b6845363` (rider). Row 108 closes with no batch; `#515` closes with this citation; the residuals already sit in rows 97 and 123, so nothing new is slotted (Kyle's 2026-10-19 rule).
**Asked of Langston:** confirm the withdrawal, and confirm the regime-source lead goes to row 123 rather than to row 108 as a narrowed batch.
**If ruled:** CC-B writes the `#515` closure, an annotation on `#624` with the lead, the row 108 status `CLOSED — no work`, and posts it to PM, who owns `MASTER_PLAN`.

## 4. REVIEWER RECORD
- Census by a helper reader (object handed: #515's four families, the active and VTS write paths) · *"where is each written today, and is it on the active path"* · hit: all four delivered by `8b13fe0b8` · re-derived y (`signal-orchestrator.ts:1579-1624` read in full; `P19_B8_10_COMPLETION_REPORT.md:1-20`; `git cat-file -e` on the m5e file; `eval-cycle.ts:1290-1306`).

## 4a. LANGSTON'S RULING (`1585404769973833800`, graded at `6c5527cc1`) AND HOW IT LANDED

- **Withdrawal confirmed.** He re-derived the four families himself and traced the transit: `signal-orchestrator.ts:1796` spreads `_displayContext` into signal metadata, re-spread at `active-execution-engine.ts:8765` and `:8873`, read by both adapters.
- **Framing correction:** #515 asked for an at-open stamp; B8.10 stamps at genesis. That is right for friction, DBS and regime. For entry liquidity the instant differs, so the System Manual note names the instant per field. Landed in §2 row 3, homed at row 123 Step 10.
- **Superseded rate withdrawn:** the "1 in 3 / 1 in 4" figures were the 2026-07-30 numbers that #624's own 2026-07-31 correction replaced (`RUNNING_ISSUES.md:2592-2598`), and its correction 2 withdraws the class asymmetry. No rate is quoted anywhere in this closure; it is owed at row 123 P7.
- **Lead routing:** not a new lead and not a narrowed row 108. The source difference is a reviewed choice (`eval-cycle.ts:1288-1292`), and row 123's pre-audit §4 already carries #624's cause. Recorded on #624 as evidence for its option (c), a named degraded source with a `source` marker, with xStock VTS as a working precedent. The repair stays Kyle's call.
- **Row 97:** cite `RUNNING_ISSUES.md:195`; row 97 Step 1 flags that #561's HOME line there is stale.
- **Written:** #515 closed, #624 annotated, plan row 108 `CLOSED — no work`, PM told.

## 5. PLAIN-LANGUAGE SUMMARY

Row 108 was meant to start recording four pieces of trade context on paper trades that only the VTS recorded. That work was already done in July by an earlier batch, and the issue was never updated. The two leftovers already belong to other batches: one fixes how the Open Trades table shows order-book depth, and one looks at why the overall regime is sometimes missing. So I propose closing row 108 with no work.
