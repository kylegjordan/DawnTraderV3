# GATES-OUTSIDE-SQE SWEEP, 2026-07-16 — verbatim copy (B-MECHANICS-AUDIT C1)

> **Source:** Helsinki `/home/langston/inbox/p19-b8-5/GATES_OUTSIDE_SQE_SWEEP.md`, 5,172 bytes, mtime 2026-07-16 20:32:43Z, sha256 `32c463554b0e399e4323da9cdbcab74caa31dde8ca8fd8661e57951200fb42b4`, copied 2026-12-23 by CC-A.
> **What it is:** CC-B's operands and **PROPOSED** dispositions for five quality-axis sites outside the SQE, plus one amendment recording Langston's concurrence on site 1. **It does NOT hold Langston's rulings on sites 1-5** — those are in `LANGSTON_RULINGS_2026-07-16.md` beside this file (Langston, `1585139230517235854`, C1).
> Everything below the rule is the file, byte for byte.

---

# GATES-OUTSIDE-SQE SWEEP (Kyle standing rule 2026-07-16) — enumeration + operands for Langston rulings

## QUALITY-AXIS SITES (the five needing dispositions)

1. **[11.8B] netEV open-gate** — `active-execution-engine.ts` :~2481-2546 (`EV_REJECT`).
   OPERANDS (exact): primary = `(signal as any).chosenNetEv` — the STORED best-of-both netEV from the rtb_signals row, which the RTB refresh RE-COMPUTES each cycle (re-decide + atomic re-snapshot, B7.2 OBJ-4) — gate is `chosenNetEv > 0`. So it compares the LAST-REFRESH value (may postdate the SQE pass by up to a refresh interval; catches rows whose EV drifted negative between refresh and promotion-open). FALLBACK when chosenNetEv is NULL (legacy rows): `evaluateTradeExpectancy` = a true OPEN-TIME taker-leg recompute at current prices. CARVE-OUT: exploration-stamped admits pass even when negative (:~2494, EXPLORATION_OPEN — the stamp is honored, not gates-drifted). My read: the decay-backstop case on the primary path (the operand is fresher than the SQE-pass value), plus a genuine open-time recompute on the fallback. PROPOSED: JUSTIFIED-OUTSIDE, documented in place.

2. **AMR execution_entry gate** — `active-execution-engine.ts` :3488-3508.
   OPERANDS: `evaluateAmrGates({assetClass, site:'execution_entry', strategy, sourcePool, confidence, openPositionCountForClass})`. The distinguishing operand vs the SQE's `sqe_admission` site: **`openPositionCountForClass`** — the LIVE per-class open-position count fetched at open (:3490-3492), which the SQE structurally cannot have at ranking time. The confidence operand is shared with the SQE site. Gate mode is self-sourced from AMR config (disabled → no-op / shadow → ledger dry-run / active → blocks) — live mode to be read at your re-read. PROPOSED: split disposition — the slot-cap leg (count-driven) = JUSTIFIED-OUTSIDE; any confidence-driven block at this site = consolidate into the SQE's AMR site. Your call on whether the split is worth the surgery vs documenting.

3. **11.7S confidence floor (already shadowed)** — :~3511-3529, `CONF_FLOOR_SHADOW site=execution_entry`.
   PROPOSED per your condition: KEEP-AS-SHADOW with the dated removal home written into #514 — "delete this site (and the SQE HF8/HF9 shadow branches) when #514's bury-or-resurrect resolves." No open-ended lingering.

4. **MAKER_MARKETABLE_DROPPED** — :2672. OPERANDS: `isMarketableAtPlacement` (venue price vs maker limit) + the stored taker netEV — drops a maker-chosen signal that is marketable at placement when its TAKER EV is not positive (the B7.2c honest-fill rule: a marketable "maker" would really fill as taker, so it must pass the taker standard). PROPOSED: JUSTIFIED-OUTSIDE (fill-honesty mechanics, requires placement-time price).

5. **B7.1 rank-time degenerate-geometry REJECT** — `ready_to_buy_service.ts` getRankedSignals (computeRankRiskFloor: `max(min_atr_fraction×ATR, min_abs_risk_fraction×entry)`).
   OPERANDS: the signal's stop distance vs a microstructure floor — rejects near-zero-stop signals FROM RANKING (an R=netEV/risk with risk→0 explodes). PROPOSED: JUSTIFIED-OUTSIDE (mathematical guard for the ranker's denominator, not a quality judgment — but flag: it does silently drop signals; consider tag-don't-drop parity). Your ruling.

## RISK/MECHANICAL SITES (enumerated for completeness — out of scope per the agreed test)
GUARDRAIL_BLOCK :2404 (risk envelope) · SIZING_INVALID :2593/:2605/:3627/:3631 · UNCLASSIFIABLE :2614/:2892/:3583 (data integrity) · DEPTH_GATE :2626 + LIVENESS_GATE :2643 (fill-safety) · VALIDATE_REJECTED :2701 (Kraken venue vetting, rule-20) · FILL_REJECTED :2728/:2734/:2748 · DUP_POSITION :2832 · kill-switch :3420 · DRY_RUN :2308 · not-running/no-context/error :3373/:3413/:3657.

## Remaining sweep legs (next pass, same doc amended)
The RTB promotion path beyond the ranker (checkRtbPromotion quality drops, if any); the orchestrator pre-SQE gates (strategy class-permission = legitimate permission, family/IMF = pre-signal generation — enumerate for the record).

## AMENDMENT 2026-07-16 (late evening) — [11.8B] ruling OVERRIDDEN by Kyle; Langston CONCURRED + amended
Kyle: the prior decision was that the RTB refresh continuously re-computing net EV SUFFICES — a blocking
re-check at open is a backdoor gate outside the SQE. Langston: "the block was the defect in my [11.8B]
JUSTIFIED-OUTSIDE call." GO/NO-GO citation (independently re-verified by Langston at code): the refresh
SQE re-check DELETES negative-EV rows (ready_to_buy_service.ts :946 evaluate / :959 deleteRtbSignals;
exploration-stamped rows survive :956 by design), and the open-gate reads the SAME stored chosen_net_ev
the SQE last passed — strictly redundant as a block. SHIPPED 5ae8d7c44 (CI green, deployed 20:31Z):
paper → EV_REJECT_SHADOW (warn + evidence-sink SHADOW row + counter + first-fire alert); LIVE KEEPS THE
BLOCK (Langston risk flag — real-money fail-safe; Kyle ratifies at the #522 pre-live gate); NULL
snapshot → EV_SNAPSHOT_MISSING data-integrity refusal. Label routing fenced by the pure
ev-block-disposition.ts (4-cell unit matrix). Record: RUNNING_ISSUES #523.
