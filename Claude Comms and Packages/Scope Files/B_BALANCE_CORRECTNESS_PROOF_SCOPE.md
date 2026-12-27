# B-BALANCE-CORRECTNESS-PROOF — SCOPE (r0.3 — APPROVED)

change-class: architecture

**Row:** `SPRINT_TO_LIVE_PLAN.md` §4 row 87a (`#614` proof leg, `#620`, the four `#618` residuals, the proof-method correction). **Owner:** CC-C (ANALYST Claude). **Slot:** PM wait-fill, cross-session 2026-12-27 (slot check `1-system-manual/pm/slot-checks/20261227T011646Z_CC-C`), basis Kyle Dec 23 ("anyone waiting on a hold works on batches that do not depend on it"). **Predecessor:** row 87 `B-COST-MATH-CONSOLIDATION`, closed 2026-07-31.
**PM limits for Step 1:** code and history reading only — no staging or database read, no deploy, no deploy-window row; Step 2 waits for PM's word after Langston rules. **Every staging or database read this batch needs is listed in §D and runs only after release-done, with PM clearance.**
**All citations at `dcbc14318`** (`origin/migration/aws-supabase`), re-read for r0.2; r0.1's line cites held at Langston's stamp `01b5829f6` and here.
**Out of scope:** the main Dashboard and the AI pages (Kyle 2026-10-19). Live-mode money held and the open-position mode discriminator stay with row 180 / `#734` (CC-A). The session-paired daily-loss denominator (`getPortfolioBalanceV2`, `#632`) is unchanged by design.

**Why `architecture`, with no contingency (Langston r0.1 ruling 4):** OBJ-2 adds a standing per-close check and OBJ-6 a standing alert (System Impact Map scope); OBJ-7 writes into the System Manual's money-held section; OBJ-3 may change the money-held formula that feeds both class sizers, the position-size cap, max-total-exposure and pre-execution validation. Those obligations stand whatever OBJ-3 decides. **The blast-radius claim is sourced, not recalled:** System Impact Map §6.3 (`SYSTEM_IMPACT_MAP.md:864-869`) and System Manual *Key Functions* (`SYSTEM_MANUAL.md:3856`) name these consumers, and the code search confirms five production call sites at `11f1370e7` (`node scripts/crew-tooling/code-refs.mjs getMoneyHeld --file server/services/guardrail-settings.ts`, imports and tests excluded): `xstock_spot/active-dispatch.ts:283` (xStock sizing), `signal-orchestrator.ts:2425` (crypto sizing), `trade-safety.ts:768` (max-total-exposure), `guardrail-settings.ts:272` (`buildSettingsFromGuardrails` → position cap and pre-execution validation), `active-execution-engine.ts:9141` (execution evidence). Code search reads the working tree, so the count is re-run at Step 2 on a clean checkout. If OBJ-3 ends with no formula change, any re-declaration happens at that moment, never at close (`#1245`: a downward re-declaration at close strands the checker's doc-gap alert).

**STEP 1 APPROVED — Langston 1586563802969940040 at `3082c3229` (Review = Approved).** r0.3 records his two §5 answers and three Step-2 carries below; no objective was added outside them. Step 2 waits on PM's word.

## r0.2 → r0.3 (Langston's §5 answers, folded)
| # | ruling | where it lands |
|---|---|---|
| Q1 | **move, don't copy:** `git mv` `c2_v6_reconstruction.sql` to the proof tool's home under a version-neutral name, nothing left behind; forward pointer added at `B_PAPER_STANDARD_REGISTRATION_PRE_AUDIT.md:113`; `B_MECHANICS_AUDIT_EVIDENCE/OBJ4_CHUNKS/pin_files.txt:9217-9218` is a frozen evidence listing and is NOT rewritten — the new home carries the pointer; the `.out.csv` receipt stays where it is | OBJ-1 |
| Q2 | **I4 is partial for every mirror-sourced reason** (`start_new`, `auto_divergence`, `launch_snap`): `executeReanchor` stores eight fields and no mirror snapshot. Only `measurement_override` has enforced provenance (`portfolio-anchor-service.ts:157-165`). I4's testable reach is stated as (i)-(iii) below, and the **forward fix folds into OBJ-1 (§9.4 disposition 1):** `reanchorToLive` persists the mirror snapshot (figure, per-asset breakdown, fetch time) beside the event in one nullable column written only there, with the proof named as its reader | OBJ-1 I4 |
| C1 | the `measurement_override` gap is asymmetric: System Manual has zero occurrences (an addition); SIM has it at `:145` (P19-B8.6), so `:143` needs a cross-reference | §1.a, §4 |
| C2 | §D.6 "which arm breached" is a reconstruction unless the carrier is named: `module_constants` keeps no value history, so the carrier is each re-anchor alert body (bps and count quoted at mint) | §D.6 |
| C3 | fix I4's clause text pairing `start_new` with `measurement_override` | OBJ-1 I4 |
| O3 | OBJ-3 opens on Langston's measured fact: all three `Balance re-anchored` alerts carry the SAME mirror figure, $824.11 — live `launch_snap` v1 2026-07-05, paper v4 2026-08-12 (30.8 bps), paper v6 2026-11-20 (−0.0 bps, 4 min-notional-blocked). Paper v1/v2/v3/v5 have no alert row (weak-negative: `reanchorToLive` swallows a failed announce, `:239-242`). If the live account is not moving, an auto re-anchor resets paper to a constant | OBJ-3 |

## r0.1 → r0.2 (what changed and why)
| # | source | change |
|---|---|---|
| L1 | Langston: §0's NO wrong as a census | §0 gains a fourth row, `B-PAPER-STANDARD-REGISTRATION` (mine, closed 2026-12-07), whose committed `c2_v6_reconstruction.sql` already reconstructs money held before and after every paper anchor event. OBJ-1's money-held invariant now EXTENDS that query instead of writing a third spelling. Corpora list adds `B_PAPER_STANDARD_*` and `scripts/analysis/`. |
| L2 | Langston: I1 tests the writer, not the balance | I1 restated as a single-writer / out-of-band-write test, with matching fixtures and its NULL arm (v1 has no predecessor). Its third clause is recorded as an existing live fence, not a proof leg. |
| L3 | Langston: missing anchor-boundary identity | new **I4**: within an epoch money held moves only by realized P&L; across a boundary the whole unexplained jump is `new − old` and must be attributable to the anchor's source. Population difference between I2 (hot retention) and the money-held realized term (since anchor) pre-registered. |
| L4 | Langston: OBJ-3 is live | OBJ-3 opens with the CURRENT anchor (Langston's 01:35Z read: v6 `auto_divergence`, add-back $332.17 of $874.31) and the premise gap; option (c) split into its two trigger arms. §D.0 added. |
| L5 / PM-3 | Langston Q3, PM step check item 3 | the automatic re-anchor row gets a rule-24 outcome and a disposition: outcome (2), disposition (2) provisional, with an explicit reclassification trigger. |
| L6 | Langston Q4 | class contingency dropped (above). |
| PM-1 | PM step check item 1 | §1.a names the System Impact Map and System Manual sections read, and the gaps found in them. |
| PM-2 | PM step check item 2 + Langston's second ruling (1586560316786081965) | introducing commits quoted verbatim for `getMoneyHeld`, `readClosedTradesHotRetentionDays`, the producer catch sites **and `logPnlReconciliation`** (`171a4f150`, not `3cd197b34`, whose own text says it repaired an existing check); `git log -S` re-run NOT path-limited, which matters because three rows sit in the renamed `active-*` files. The class's blast-radius claim now cites the two maps and a code-search census. |

---

## 0. THE ROW'S FIRST QUESTION — DID AN EARLIER BATCH ALREADY DELIVER THIS PROOF? **NO — BUT ONE BUILT HALF THE INSTRUMENT.**

| batch | what it proved or built | what it did NOT prove | citation |
|---|---|---|---|
| `B-BALANCE-TRUTH` (`#618` legs 1-2, closed 2026-09-23) | the kill-switch denominator uses the numerator's SQL aggregate (OBJ-1); display aggregates recompute exactly from `closed_trades` (OBJ-2) | any comparison against `portfolio_anchor_events`; its honest residual names no anchor-ledger check | `Batch Completion/B_BALANCE_TRUTH_COMPLETION_REPORT.md` |
| `B-BALANCE-SESSION-PAIRING` (`#618` leg 1, closed 2026-11-10) | the money-held formula's terms reconciled at two instants ($583.08; fixed cut $575.04788585) | a proof across the anchor history — residual 4, verbatim: *"It does not establish future profitability or guarantee that every later anchor has valid semantics; row 87a owns that broader balance-correctness proof."* | `Batch Completion/B_BALANCE_SESSION_PAIRING_COMPLETION_REPORT.md` §5 items 1, 4 |
| `B-COST-MATH-CONSOLIDATION` OBJ-5 (`#614` repair leg) | the C5 balance self-check no longer reads a non-existent column (`3cd197b34`) and can fail (`e4229728a`) | the balance itself — `#614`: *"it says NOTHING about whether the balance is correct"* | `RUNNING_ISSUES.md` `#614` |
| **`B-PAPER-STANDARD-REGISTRATION`** (CC-C, closed 2026-12-07) | **`scripts/analysis/paper_standard/c2/c2_v6_reconstruction.sql`** (introduced `eae5aa070` 2026-12-07, verbatim: *"B-PAPER-STANDARD-REGISTRATION: Step 2 r5 — one denominator, split receipt, size control by class and committed"*): reconstructs `getMoneyHeld` before and after **every** paper anchor event, predicate-faithful to production (`coalesce(reconstructed_net_pnl, pnl)` = `HONEST_PNL`; `close_reason not in ('never_filled','hard_reset')` = `notNonOutcomeReason()`), with per-event `delta` and `rebase` columns. Its scope `:133` is where `closed_trades.hot_retention_days = 365` was measured. | it RECONSTRUCTS; nothing RULES on `rebase` or `delta`, and it was run once for a different question (the paper-standard capital basis), not as a standing proof | the `.sql` file and its `.out.csv`; `Scope Files/B_PAPER_STANDARD_REGISTRATION_SCOPE.md:66,133`; `B_PAPER_STANDARD_INCUMBENT_RECEIPT.md:63` |

⇒ **The proof leg stands, and it starts from the committed reconstruction.** The row shrinks by (a) the done `#614` repair leg and (b) the reconstruction query, which OBJ-1 extends rather than re-writes.
**How r0.1 missed row 4:** the corpora list searched by component name in the balance batches' own documents, and never searched `scripts/analysis/` or the paper-standard batch — an enumerator blind spot (`#453`), recorded so the Step-2 census does not repeat it.

---

## 1.a ARCHITECTURAL READ (MANDATORY 1.a)

| document · section | what it says for this batch | gap found |
|---|---|---|
| System Impact Map · Layer "Two-axis model" note *P19-B8.2 BALANCE-POLICY STATE* (`SYSTEM_IMPACT_MAP.md:143`) | the anchor ledger, its only writers (`executeReanchor` + `reanchorToLive`), the friction-divergence auto re-anchor | the reason set reads `start_new \| auto_divergence \| launch_snap` — **omits `measurement_override`** (added P19-B8.5; `shared/schema.ts:1321`, `AnchorReason` at `portfolio-anchor-service.ts:27`) |
| System Impact Map · §6.3 *Dynamic Sizing Engine / Paper Position Sizing* (`:857-869`) | `getMoneyHeld` as the paper capital source: upstream writers (`executeReanchor`, B75 retention), downstream readers (both producers, `buildSettingsFromGuardrails`, position cap, validation, exposure) | silent on what an `auto_divergence` anchor value MEANS for the add-back — the premise OBJ-3 tests |
| System Impact Map · §9.15 *C5 Financial Diagnostics* (`:1211-1216`) | verification-only, never acts; `logPnlReconciliation` per close; stream choice load-bearing | its call-site line numbers (`active-execution-engine.ts:2268/:2280`) are stale — the call is at `:6920` today; fixed at Step 10 with OBJ-2 |
| System Manual · *Key Functions* (`SYSTEM_MANUAL.md:3850-3860`) | the money-held formula, its consumers, the refusal contract, and *"repeated producer failure currently has no dedicated persistent page (`#618` follow-up)"* — OBJ-6's premise stated in the manual | none beyond OBJ-3/OBJ-7's targets |
| System Manual · *Balance Policy & Anchor Events* (`:4403-4412`) | ledger, auto re-anchor mechanics (sqrt-impact divergence, cooldown), launch snap, the ratio stamp | same `measurement_override` omission at `:4409`; describes the trigger as "a bounds breach" without saying the breach has TWO arms (bps, or min-notional split count) — the distinction OBJ-3 option (c) needs |

**Disposition of the two doc gaps (§9.4):** folded into this batch — the Step-10 content updates to both maps correct the reason set and the trigger's two arms (disposition 1, the batch depends on the trigger description being right).

## 1.b PROVENANCE (MANDATORY 1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#614`, `#618`, `#620`), `BATCH_CATALOG.md` (B-BALANCE-SESSION-PAIRING, line 1589), `CHANGES_AND_FIXES.md` (:4477), the completion reports above, `Change Lists/B_BALANCE_SESSION_PAIRING_CHANGE_LIST.md`, `Scope Files/B_BALANCE_SESSION_PAIRING_SCOPE.md` + `_PRE_AUDIT.md`, **`Scope Files/B_PAPER_STANDARD_REGISTRATION_SCOPE.md` + `B_PAPER_STANDARD_INCUMBENT_RECEIPT.md`, `scripts/analysis/paper_standard/`** (added r0.2), `B_COST_MATH_CONSOLIDATION_PRE_AUDIT.md:31-32` (the `portfolio_state` write census), `bridge/canonical/DawnTrader_System_Invariants_Design_Guarantees.md`. **`git log -S` run repo-wide, not path-limited** (r0.2).

### Tier 1 — behaviour this batch may change

| component | introducing commit (verbatim) | original intent | rule-24 outcome · disposition |
|---|---|---|---|
| `getMoneyHeld` (`guardrail-settings.ts:191-235`) | `4b54a052b` 2026-11-05 *"B-BALANCE-SESSION-PAIRING Step-3: sizing and the exposure cap read the money held; the kill switch keeps its session pairing"* (deployed `e0e68dfdb`) | header: *"money held = the anchor value + the entry cost of every paper position OPEN at the anchor event + realized P&L since it … This is INVARIANT T3 as written"*; canonical `:38`: *"Guardrail risk calculations MUST use Current Balance (realized only), not Portfolio Value."* | correct for operator anchors · **(1) still relevant and correct**, except the add-back under `auto_divergence` → see next row |
| the add-back premise under an `auto_divergence` anchor (`storage.getStraddleEntryCostAt`, note at `storage.ts:3849-3853`: *"An anchor value is cash NOT committed to paper positions at the event, so these positions' committed cash is added back (A4)"*) | add-back: `4b54a052b` (above). Auto re-anchor + ledger: `3ac778d0c` 2026-07-05 *"P19-B8.2 Step-3: Kraken-mirror start (fail-hard, read-only confirm), 7+2 ghost deletions (incl. $10k exposure/drawdown denominators), anchor-version ledger + auto friction-divergence re-anchor w/ cooldown, balance-ratio-at-open stamp (honest NULLs, VTS by-absence), …"* | A4 is a statement about a PAPER cash balance; an auto anchor's value is the Kraken mirror (free USD + USD stablecoins), which *"cannot see a paper position"* (`B_BALANCE_SESSION_PAIRING_SCOPE.md:35`). The two were built months apart and never reconciled. | **outcome (2) working-as-designed-but-UNADDRESSED; disposition (2) provisional — relevant, may need updating to today's intent, decided by OBJ-3 under KD-34.** **Reclassification trigger, stated now:** if OBJ-3 lands on option (b) or (c), this was outcome (1), a defect in a live sizing input, all along, and the completion report says so. |
| `logPnlReconciliation` call (`active-execution-engine.ts:6920`) → `c5-financial-diagnostics.ts:226` | **introduced** `171a4f150` 2025-12-12 *"Update report generation timestamps and add new diagnostic logs"* (pre-governance, Replit era; repo-wide `git log -S`, so the 2026-07-03 `active-*` rename does not hide it — the canonical corpus has no coverage of C5, itself recorded at System Impact Map §9.15). Later reshaped by `3cd197b34` 2026-07-30 *"B-COST-MATH-CONSOLIDATION Step-3 (part 2): repair the four self-checks, and #618 is a risk-path issue"*; `e4229728a` *"B-COST-MATH-CONSOLIDATION Step-4: the re-anchored check could not fail, and my 409 pushed the fake zero into the browser"* | demoted to `OBSERVED`: it compares two spellings of one number; `#620`'s real invariant (computed net = persisted net) is unchecked | (1) real gap in a check · **(2) needs updating** (OBJ-2) |
| `readClosedTradesHotRetentionDays` (`guardrail-settings.ts:159-176`) | `4b54a052b` (above); the two-row refusal added at r3 after Langston's Step-4 condition (b) | refuse when the retention key is ambiguous | filters `module_name` + `constant_name` only, while the B75 sweep and horizon readers use the four `'*'` scopes (`DATA_LIFECYCLE_SCOPE_SQL`, `hot-horizon.ts:25-31`) · **(2) needs updating** (OBJ-5) |
| the audit cast `blockReason: riskCheck.code as InsertExecutionAttemptAudit['blockReason']` (`active-execution-engine.ts:7774`) | the `as any` form: `548938171` *"Add execution metrics and logging to track trading decisions"* (pre-governance); narrowed to this typed cast by `60a4db0d4` *"B-OPEN-REFUSAL-DURABLE-ROW: Step 3 — one durable promotion-attempt row per committed promotion (#1083)"*; removal declined at SESSION-PAIRING change list r3 (c): *"removing it moves drift detection to tsc … touches a line B-ENTRY-GATE also edits inside the joint deploy; offered to `#618` as a follow-up"* | storability fenced by `b-balance-session-pairing-block-reason-enum.test.ts`, not by the compiler | **(2) needs updating** (OBJ-4) |
| the two producers' catch sites (`signal-orchestrator.ts:2425-2427`, `xstock_spot/active-dispatch.ts:283-285`) | both introduced by `4b54a052b` (above); change list `823bcfc7c` *"B-BALANCE-SESSION-PAIRING Step-4: change list (code 4b54a052b)"* records at line 129: *"no dedicated system alert in tracked application code"* | refuse sizing by name; an early producer refusal leaves the audit and RTB carriers empty | **(2) needs a page** (OBJ-6) |
| `friction-divergence-evaluator.evaluateReanchorTrigger` (`friction-divergence-evaluator.ts:345-352`) | `3ac778d0c` (above) | breach on EITHER `divergenceBps > maxDivergenceBps` OR `minNotionalDelta` (= `splits24h`, a COUNT of min-notional-split samples) `> minNotionalDeltaMax`, outside the cooldown. **An auto re-anchor can fire at ~0 bps on the count arm alone** (Langston, verified at the ref; v6's own alert reports −0.0 bps, 4 blocked candidates). | read only unless OBJ-3 chooses an arm of (c) · **(1) still relevant**, pending OBJ-3 |

### Tier 2 — read or called only
`executeReanchor` (`portfolio-anchor-service.ts:152-206`) — the sole runtime writer of `portfolio_state.balance`/`anchor_version` (census `B_COST_MATH_CONSOLIDATION_PRE_AUDIT.md:31-32`; one out-of-band precedent, the 2026-07-15 migration); `getAnchorState` / `getAnchorEventByVersion` / `getLastAnchorAt`; `storage.getRealizedPnlSince`; `computeRealizedPnl`; `parseLifecycleNumber`; `c2_v6_reconstruction.sql`. All **(1) still relevant and correct**.

**Edge-finding method (KD-184):** not loaded — no trading threshold, gate, score or calibration value is fitted or changed. OBJ-6's repeat count is an operational paging threshold; OBJ-3 option (c) touches re-anchor trigger arms, and **if OBJ-3 chooses to change a trigger knob rather than switch an arm off, the skill is loaded at that point** and the scope amended.

---

## 2. OBJECTIVES

### OBJ-1 — The balance-correctness proof (the `#614` proof leg)
A committed, read-only, second-party-runnable proof over every paper anchor version still inside `closed_trades` hot retention, built by **extending `c2_v6_reconstruction.sql`** (one spelling of the reconstruction, not a third), **moved by `git mv`** to the proof tool's home under a version-neutral name (Q1 above). Four invariants, each stated with what it can and cannot detect:
- **I1 — single writer, no out-of-band write.** Chain `old_balance(v) = new_balance(v−1)`, contiguous versions, `v1.old_balance IS NULL` (its NULL arm). *Honest limit:* `executeReanchor` reads old, writes new and bumps the version in one transaction under a unique index, so on real data this can fail only on an out-of-band balance write or a deleted ledger row — that is what it tests. The newest-row-equals-state clause is **already a live fail-closed fence** (`guardrail-settings.ts:201-203`) and is recorded, not re-proved. **Fixtures:** an out-of-band `portfolio_state.balance` write; a deleted mid-ledger row; a non-NULL v1 `old_balance`.
- **I2 — each close's persisted P&L is the arithmetic of its own fills.** `pnl` (and `reconstructed_net_pnl` where set) equals `computeRealizedPnl` re-applied to the row's own fills, quantity, side and fees, to column precision. **Fixture:** one mis-persisted pnl.
- **I3 — money held reconstructs at every logged instant.** The extended reconstruction equals each `[B-BALANCE-SESSION-PAIRING][MONEY_HELD]` figure to $0.01, as well as `c2`'s before/after at each event. **Fixture:** one straddler dropped.
- **I4 — the anchor-boundary identity (new).** Within one anchor epoch, money held moves by realized P&L and nothing else (the straddler term is constant for the anchor's life, `B_PAPER_STANDARD_INCUMBENT_RECEIPT.md:63`). Across a boundary, the whole unexplained movement is `new_balance − old_balance` (`c2`'s `rebase`) and must be attributable to the anchor's own source — the mirror fetch for `auto_divergence`/`launch_snap`, the enforced `note` for `measurement_override`. **I4 is PARTIAL for every mirror-sourced reason** (`start_new`, `auto_divergence`, `launch_snap`) because no mirror snapshot is stored; its testable reach there is (i) `new_balance` equals the mirror figure quoted in that version's contemporaneous re-anchor alert (a copy check, not a truth check), (ii) each `auto_divergence` row's trigger pair is consistent with a breach of one arm, (iii) no re-anchor alert for a version ⇒ not mirror-sourced — weak-negative only (`reanchorToLive` swallows a failed announce, `portfolio-anchor-service.ts:239-242`). **Forward fix (makes I4 total from the next anchor):** `reanchorToLive` persists the mirror snapshot beside the event; the proof is its named reader. **Fixtures:** a ledger rebased by a wrong number (I1-I3 all pass on it; I4 must fail); an intra-epoch jump with no close.
- **Pre-registered population difference:** I2 covers hot retention (365 days, measured at `B_PAPER_STANDARD_REGISTRATION_SCOPE.md:133` — re-read at Step 2); the money-held realized term covers only since-anchor. They are different denominators and are reported separately, never folded.
- **Verify:** each fixture turns its invariant red before the real-data PASS is read; the staging run reports each invariant with object, population (rows, versions, date range) and ref; any discrepancy gets a rule-24 outcome, not a quiet fix.

### OBJ-2 — Engine-computed net equals persisted net (`#620`)
After the close row is written by `trade.id`, re-read its persisted net and pass it as `dbNetPnl` into the existing reconciliation (or assert at the write seam — chosen at Step 2), so the one unchecked P&L hop is checked on every close.
- **Verify:** mutation-proved both directions (a forced precision drift goes red; an untouched close goes green); a failure writes a named line on the error stream and never blocks the close (same posture as the other C5 checks, confirmed at Step 2).

### OBJ-3 — Decide the `auto_divergence` anchor/straddler premise (KD-34) — LIVE, NOT ARCHIVAL
**It opens with two live facts.** (1) All three re-anchor alerts carry the same mirror figure, $824.11, across 4.5 months (O3 above) — the strongest form of the (c) question. (2) Langston's own read at 2026-12-27T01:35:11Z (staging log, not a §D read): the anchor governing sizing and every money-held consumer **today** is v6 `auto_divergence` (2026-11-20T07:41:46Z, anchor $824.11); the add-back is **$332.17 of $874.31 — 38% of the published figure** ($542.14 without it). §D.0 re-takes this at Step 2; this scope does not carry his number forward as its own.
**The question:** A4 (*"an anchor value is cash NOT committed to paper positions"*) is a statement about a paper cash balance; an auto anchor's value is the Kraken mirror, which cannot see paper positions. Does adding back paper straddlers to a mirror value overstate money held?
**Options laid out at Step 2 on the measured ledger:** (a) keep the add-back for every reason; (b) add back for operator reasons only; (c) stop automatic re-anchoring of paper — **two decisions, one per arm**: (c-bps) the divergence-bps arm, (c-count) the min-notional-split count arm, which can fire at ~0 bps. Decided by the owner + Langston + Coltrane on a provenance pack, recorded by PM (KD-34). If it changes the formula or an arm, it is implemented and OBJ-1 I3/I4 re-run as evidence.
- **Verify:** a recorded decision citing the measured events and the live magnitude; if code changes, unit tests per reason / per arm and the OBJ-1 re-run.

### OBJ-4 — Retire the audit cast
Replace the cast at `active-execution-engine.ts:7774` with a compile-time relation, so a `TradeSafetyResultCode` the database enum cannot store fails `tsc` as well as the unit fence — or, if Step 2 shows the B-ENTRY-GATE conflict still holds, retire the item by recorded decision naming the test fence as the guard.
- **Verify:** mutation — a code added to `TradeSafetyResultCode` but not to the enum fails the type check; tsc at or below baseline.

### OBJ-5 — One reader for the retention key
The money-held reader and the B75 sweep resolve `closed_trades.hot_retention_days` through one shared resolver with the four `'*'` scopes and `parseLifecycleNumber`; the more-than-one-row refusal stays.
- **Verify:** a fixture with a narrower-scope row present returns the same value from both readers (today they could differ).

### OBJ-6 — A persistent page for repeated producer refusals
When `MoneyHeldUnavailable` keeps refusing at either producer, a system alert fires (owner CC-C), deduped, clearing itself on the next successful money-held read.
- **Verify:** fake-clock unit test — fires on the Nth consecutive refusal, not below it, clears on recovery; positive control that the producer path reaches the counter before any audit or RTB carrier exists. N is sized from §D.8.

### OBJ-7 — The corrected proof method, written where proofs are read
Any later proof of a balance-guardrail pause starts from candidates **eligible to reach the guardrail**, excluding upstream capacity blocks (`BOOK_FULL` and peers), never the whole no-open interval. Written into the System Manual's money-held section and shipped as OBJ-1's pause query.
- **Verify:** the method text at the ref; the query run on the B-BALANCE-SESSION-PAIRING window reproduces its 2,413 guardrail decisions and separates the `BOOK_FULL` blocks.

---

## D. READS THIS BATCH NEEDS — AFTER RELEASE-DONE, WITH PM CLEARANCE; NONE RUN NOW
Each gets its object, population and ref when run. Database reads through `dt-sql` only.
0. **The current anchor tuple** — the latest `[B-BALANCE-SESSION-PAIRING][MONEY_HELD]` line in `out.log` (anchor version, reason, anchor time, anchor, straddlers, straddle entry cost, realized, closes, money held) plus a `MONEY_HELD_UNAVAILABLE` count in `error.log`. Log only, no database — but still taken under PM's no-staging-read terms, i.e. after release-done. Re-taken, never carried from Langston's read.
1. `portfolio_anchor_events` for paper, every version (old/new balance, reason, divergence, min-notional delta, note, occurred_at) + the paper `portfolio_state` row — I1, I4, OBJ-3.
2. Paper `closed_trades` inside hot retention (`closed_at IS NOT NULL`): id, side, fills, quantity, `total_cost`, `pnl`, `reconstructed_net_pnl`, `close_reason`, `closed_at`, `metadata->>'admissionBasis'` — I2.
3. Positions open at each anchor instant (the straddler population per version) — I3, I4, OBJ-3. Re-run `c2_v6_reconstruction.sql` as the baseline.
4. `[MONEY_HELD]` lines from `out.log` and its archives (`console.log`) — I3; read the stream's reach first (`ls` the archives; the D+1 filename rule; `zgrep` for `.gz`).
5. `module_constants` rows for `closed_trades.hot_retention_days` at **every** scope, not only `'*'` — OBJ-5 and the 365-day window.
6. Per `auto_divergence` event, which arm breached, **read from the carrier — that version's re-anchor alert body** (bps and count at mint); today's `friction_divergence` knobs are read too but are NOT compared to old events (`module_constants` keeps no value history) — OBJ-3 (c-bps vs c-count).
7. `execution_attempt_audit.block_reason` distribution since the enum migration — OBJ-4.
8. `MoneyHeldUnavailable` refusal lines in the error stream (count, longest run, symbols) — sizes OBJ-6's N.

---

## 3. UI SURFACE
None of the seven objectives renders anywhere. Step 7 evidence is the OBJ-1 proof run, the OBJ-2 per-close line, the OBJ-6 alert test and the tsc/test results — stated so the step is a judgement, not a skip. The paper Dashboard tab's balance figures are untouched; the main Dashboard and AI pages are excluded.

## 4. DOCUMENT SET (architecture)
Scope (this file) · pre-audit · completion report · BATCH_CATALOG · PHASE_HISTORY · System Manual (money-held section: OBJ-3 outcome, OBJ-7 method; *Balance Policy & Anchor Events*: reason set + the trigger's two arms) · System Impact Map (OBJ-2 check, OBJ-6 alert, OBJ-5 resolver; §9.15 call sites; the B8.2 note's reason set) · RUNNING_ISSUES (`#614` proof leg, `#618` four follow-ups, `#620`) · SPRINT_TO_LIVE_PLAN row 87a · CHANGES_AND_FIXES (judged) · ADJUSTMENT_FRAMEWORK (judged — OBJ-7 is a measurement method; OBJ-3 may touch friction-divergence knobs) · memory files · task list row.

## 5. FOR LANGSTON (r0.2)
1. §0 row 4 and OBJ-1's "extend `c2`" — enough, or should c2 itself be promoted out of `scripts/analysis/` into the proof tool?
2. I4's attribution clause — is "attributable to the anchor's own source" testable for `auto_divergence` with what the ledger stores (no mirror snapshot is persisted beside the event), or does OBJ-1 need to say I4 is partial for auto anchors?
