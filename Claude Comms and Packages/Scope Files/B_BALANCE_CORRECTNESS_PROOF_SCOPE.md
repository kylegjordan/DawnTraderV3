# B-BALANCE-CORRECTNESS-PROOF — SCOPE (r0.1)

change-class: architecture

**Row:** `SPRINT_TO_LIVE_PLAN.md` §4 row 87a (`#614` proof leg, `#620`, the four `#618` residuals, the proof-method correction). **Owner:** CC-C (ANALYST Claude). **Slot:** PM wait-fill, Discord/cross-session 2026-12-27 (slot check `1-system-manual/pm/slot-checks/20261227T011646Z_CC-C`), basis Kyle Dec 23 ("anyone waiting on a hold works on batches that do not depend on it"). **Predecessor:** row 87 `B-COST-MATH-CONSOLIDATION`, closed 2026-07-31.
**PM limits for Step 1:** code and history reading only — no staging or database read, no deploy, no deploy-window row; Step 2 waits for PM's word after Langston rules. **Every database or staging read this batch needs is listed in §D and runs only after release-done, with PM clearance.**
**All citations at `98ca649e5`** (`origin/migration/aws-supabase`) unless stated.
**Out of scope:** the main Dashboard and the AI pages (Kyle 2026-10-19). Live-mode money held and the open-position mode discriminator stay with row 180 / `#734` (CC-A). The session-paired daily-loss denominator (`getPortfolioBalanceV2`, `#632`) is unchanged by design.

**Why `architecture`:** OBJ-3 can change the money-held formula, which feeds both class sizers, the position-size cap, the max-total-exposure cap and pre-execution validation — signal-pipeline math (System Manual scope) — and OBJ-2/OBJ-6 add a standing invariant check and a standing alert (System Impact Map scope). If OBJ-3 closes with no formula change, re-declaring down is Langston's call at Step 4.

---

## 0. THE ROW'S FIRST QUESTION — DID AN EARLIER BATCH ALREADY DELIVER THIS PROOF? **NO.**

Answered from the two completion reports and the code, not from memory:

| batch | what it proved | what it did NOT prove | citation |
|---|---|---|---|
| `B-BALANCE-TRUTH` (`#618` legs 1-2, closed 2026-09-23) | the kill-switch denominator uses the numerator's SQL aggregate (OBJ-1); display aggregates recompute exactly from `closed_trades` (OBJ-2: 14.28 / −25.11 / −295.10, exact) | any comparison of the balance against `portfolio_anchor_events`; its HONEST RESIDUAL says "Only paper mode was checked" and names no anchor-ledger check | `Batch Completion/B_BALANCE_TRUTH_COMPLETION_REPORT.md` §OBJECTIVES, §HONEST RESIDUAL |
| `B-BALANCE-SESSION-PAIRING` (`#618` leg 1 sizing/exposure, closed 2026-11-10) | the money-held formula's terms reconciled at two instants (first live figure $583.08; fixed cut $575.04788585) | a proof across the anchor history; its residual 4 says verbatim: *"It does not establish future profitability or guarantee that every later anchor has valid semantics; row 87a owns that broader balance-correctness proof."* | `Batch Completion/B_BALANCE_SESSION_PAIRING_COMPLETION_REPORT.md` §5 items 1 and 4 |
| `B-COST-MATH-CONSOLIDATION` OBJ-5 (`#614` repair leg) | the C5 balance self-check no longer reads a non-existent column (`3cd197b34`) and can fail (`e4229728a`) | the balance itself — `#614` states: *"it says NOTHING about whether the balance is correct"* | `RUNNING_ISSUES.md` `#614` body and its 2026-09-30 note |

⇒ **The row does not shrink on the proof leg.** It shrinks by exactly one thing already recorded in the plan cell: the `#614` repair leg is done and is not re-opened here.

---

## 1. PROVENANCE (MANDATORY 1.b)

**Corpora searched:** `RUNNING_ISSUES.md` (`#614`, `#618`, `#620`), `BATCH_CATALOG.md` (B-BALANCE-SESSION-PAIRING row, line 1589), `CHANGES_AND_FIXES.md` (line 4477), the two completion reports above, `Change Lists/B_BALANCE_SESSION_PAIRING_CHANGE_LIST.md`, `Scope Files/B_BALANCE_SESSION_PAIRING_SCOPE.md` + `_PRE_AUDIT.md`, `bridge/canonical/DawnTrader_System_Invariants_Design_Guarantees.md`, and `git log -S` on the symbols below (path-limited to the declaring file for speed; a rename would be missed — re-run unlimited at Step 2).

### Tier 1 — behaviour this batch may change

| component | introduced | original intent (quoted) | disposition |
|---|---|---|---|
| `getMoneyHeld` (`server/services/guardrail-settings.ts:191-235`) | B-BALANCE-SESSION-PAIRING, deployed `e0e68dfdb` (2026-11-07 deploy ref) | its own header: *"money held = the anchor value + the entry cost of every paper position OPEN at the anchor event + realized P&L since it … This is INVARIANT T3 as written"*; canonical `:38`: *"**INVARIANT T3:** Guardrail risk calculations MUST use Current Balance (realized only), not Portfolio Value."* | **(1) still relevant and correct** for operator anchors; **(2) may need updating** for `auto_divergence` anchors (OBJ-3) |
| the auto re-anchor (`friction-divergence-evaluator.ts:367`, `reanchorToLive('paper','auto_divergence', …)`) and `portfolio_anchor_events` (`shared/schema.ts:1315-1335`) | `3ac778d0c` 2026-07-05, verbatim subject: *"P19-B8.2 Step-3: Kraken-mirror start (fail-hard, read-only confirm), 7+2 ghost deletions (incl. $10k exposure/drawdown denominators), anchor-version ledger + auto friction-divergence re-anchor w/ cooldown, …"* | the paper balance is re-synced to the real Kraken account's free cash when paper and live diverge. B-BALANCE-SESSION-PAIRING's C-4 correction: the mirror *"cannot see a paper position"* (`B_BALANCE_SESSION_PAIRING_SCOPE.md:35`) | **decision owed (OBJ-3)** — the premise that an auto anchor value excludes committed paper cost the same way an operator anchor does is unproven |
| `logPnlReconciliation` call (`active-execution-engine.ts:6920`) → `c5-financial-diagnostics.ts:226` | `3cd197b34` 2026-07-30, verbatim: *"B-COST-MATH-CONSOLIDATION Step-3 (part 2): repair the four self-checks, and #618 is a risk-path issue"*; then `e4229728a`: *"…the re-anchored check could not fail…"* | demoted to `OBSERVED` because it compares two spellings of one number; `#620`: the real invariant, *"does the net the engine COMPUTED equal the net actually PERSISTED"*, has never been checked | **(2) needs updating** (OBJ-2) |
| `readClosedTradesHotRetentionDays` (`guardrail-settings.ts:159-176`) | B-BALANCE-SESSION-PAIRING r3 (Langston Step-4 condition (b)) | refuse when the retention key is ambiguous | **(2) needs updating** (OBJ-5): it filters `module_name` + `constant_name` only, while the B75 sweep and the horizon readers filter the four `'*'` scopes (`DATA_LIFECYCLE_SCOPE_SQL`, `server/services/data-archive/hot-horizon.ts:25-31`) — two readers of one key with different filters |
| the audit cast `blockReason: riskCheck.code as InsertExecutionAttemptAudit['blockReason']` (`active-execution-engine.ts:7774`) | the `as any` form predates governance (`548938171` "Add execution metrics and logging to track trading decisions"); narrowed to this typed cast by `60a4db0d4` (B-OPEN-REFUSAL-DURABLE-ROW Step 3). B-BALANCE-SESSION-PAIRING declined removing it (change list r3 (c): *"removing it moves drift detection to tsc … touches a line B-ENTRY-GATE also edits inside the joint deploy; offered to `#618` as a follow-up"*) | storability is fenced by a unit test (`b-balance-session-pairing-block-reason-enum.test.ts`), not by the compiler | **(2) needs updating** (OBJ-4) |
| the two money-held producers' catch sites (`signal-orchestrator.ts:2425-2427`, `xstock_spot/active-dispatch.ts:283-285`) | B-BALANCE-SESSION-PAIRING | refuse sizing by name; the change list (line 129) records *"no dedicated system alert in tracked application code"* — an early producer refusal leaves the audit and RTB carriers empty | **(2) needs a page** (OBJ-6) |

### Tier 2 — read or called only
`getAnchorState` / `getAnchorEventByVersion` / `getLastAnchorAt` (`portfolio-anchor-service.ts`) — the anchor read API; `storage.getStraddleEntryCostAt`, `storage.getRealizedPnlSince` — the two SQL terms; `computeRealizedPnl` — the one P&L function (B-COST-MATH-CONSOLIDATION); `parseLifecycleNumber` — the shared value test. All **(1) still relevant and correct**.

**Edge-finding method (KD-184):** not loaded — this batch fits or changes no trading threshold, gate, score or calibration value. OBJ-6's repeat count is an operational paging threshold, not a trading number; stated here so Langston can rule otherwise.

---

## 2. OBJECTIVES

### OBJ-1 — The balance-correctness proof (the `#614` proof leg)
A committed, read-only, second-party-runnable proof that the paper balance is right against the anchor ledger, testing three invariants over every paper anchor version still inside `closed_trades` hot retention:
- **I1 — the ledger chains.** For each version v ≥ 2, `old_balance(v)` equals `new_balance(v−1)`; the newest version's `new_balance` equals `portfolio_state.balance`; versions are contiguous with no gap.
- **I2 — each close's persisted P&L is the arithmetic of its own fills.** For every paper close in the window, `pnl` equals `computeRealizedPnl` re-applied to the row's own entry and exit fills, quantity, side and fees, to the column's precision. (This is the at-rest twin of OBJ-2.)
- **I3 — money held reconstructs.** At each instant a `[B-BALANCE-SESSION-PAIRING][MONEY_HELD]` line was logged, an independent SQL reconstruction (anchor + straddler entry cost + realized since) equals the logged figure to $0.01.
- **Verify:** each invariant shown able to FAIL on a deliberately corrupted fixture (one broken chain link, one mis-persisted P&L, one straddler dropped) before its PASS is read; the staging run reports each invariant with its population (rows, versions, date range, ref); any discrepancy gets a rule-24 outcome, not a quiet fix.

### OBJ-2 — Engine-computed net equals persisted net (`#620`)
After the close row is written by `trade.id`, re-read it and pass its persisted net as `dbNetPnl` into the existing reconciliation (or assert at the write seam — chosen at Step 2), so the one unchecked P&L hop is checked on every close.
- **Verify:** mutation-proved both directions — a forced precision drift goes red; an untouched close goes green; the check's failure writes a named line and does not block the close (same posture as the other C5 checks — confirmed at Step 2).

### OBJ-3 — Decide the `auto_divergence` anchor/straddler premise (KD-34)
Decided by the owner + Langston + Coltrane on a provenance pack, recorded by PM. The question: when the anchor is an automatic Kraken-mirror re-anchor, does adding back the entry cost of paper positions open at that instant overstate money held? Options to be laid out at Step 2 with the measured ledger (§D.1, §D.6): (a) keep the add-back for every reason; (b) add back for operator reasons only; (c) stop automatic re-anchoring of paper. If the decision changes the formula, it is implemented with the OBJ-1 proof re-run as evidence.
- **Verify:** a recorded decision citing the measured events; if code changes, unit tests per reason and the OBJ-1 I3 re-run.

### OBJ-4 — Retire the audit cast
Replace the cast at `active-execution-engine.ts:7774` with a compile-time relation, so a `TradeSafetyResultCode` the database enum cannot store fails `tsc`, not only a unit test — or, if Step 2 shows the B-ENTRY-GATE conflict still holds, retire the item by recorded decision with the test fence named as the guard.
- **Verify:** mutation — a code added to `TradeSafetyResultCode` but not to the enum fails the type check; tsc at or below baseline.

### OBJ-5 — One reader for the retention key
The money-held reader and the B75 sweep resolve `closed_trades.hot_retention_days` through one shared resolver with the four `'*'` scopes and `parseLifecycleNumber`.
- **Verify:** a fixture with a narrower-scope row present: both readers return the same value (today they could differ); the more-than-one-row refusal is kept.

### OBJ-6 — A persistent page for repeated producer refusals
When `MoneyHeldUnavailable` keeps refusing at either producer, a system alert fires (owner CC-C), deduped, clearing itself on the next successful money-held read.
- **Verify:** fake-clock unit test — fires on the Nth consecutive refusal, does not fire below it, clears on recovery; positive control that the producer path reaches the counter before any audit or RTB carrier exists.

### OBJ-7 — The corrected proof method, written where proofs are read
Any later proof of a balance-guardrail pause starts from candidates **eligible to reach the guardrail**, excluding upstream capacity blocks (`BOOK_FULL` and peers), never the whole no-open interval. Written into the System Manual's money-held section and built into OBJ-1's tool as the pause query it ships.
- **Verify:** the method text at the ref; the query run on the B-BALANCE-SESSION-PAIRING window reproduces the 2,413 guardrail decisions and separates the `BOOK_FULL` blocks.

---

## D. READS THIS BATCH NEEDS — AFTER RELEASE-DONE, WITH PM CLEARANCE; NONE RUN NOW
All through `dt-sql` (read-only `dt_reader`) or the staging log archives; each gets its object, population and ref when run.
1. `portfolio_anchor_events` for paper, every version (old/new balance, reason, divergence, occurred_at) + the `portfolio_state` paper row — I1 and OBJ-3.
2. Paper `closed_trades` inside hot retention (`closed_at IS NOT NULL`): id, side, entry/exit fill prices, quantity, `total_cost`, `pnl`, `closed_at`, `metadata->>'admissionBasis'` — I2.
3. Positions open at each anchor instant (the straddler population per version) — I3 and OBJ-3.
4. `[MONEY_HELD]` lines from `out.log` and its archives (it is `console.log`) — I3; read the stream's reach first (`ls` the archives; the D+1 filename rule).
5. `module_constants` rows for `closed_trades.hot_retention_days` at **every** scope, not only `'*'` — OBJ-5 (does a divergent row exist today?).
6. The friction-divergence evaluator's enable setting and cooldown, and the count and dates of `auto_divergence` events — OBJ-3.
7. `execution_attempt_audit.block_reason` distribution since the enum migration — OBJ-4.
8. `MoneyHeldUnavailable` refusal lines in the error stream (count, longest run, symbols) — sizes OBJ-6's N with data.

---

## 3. UI SURFACE
None of the seven objectives renders anywhere. Step 7 evidence is the OBJ-1 proof run, the OBJ-2 per-close line, the OBJ-6 alert test and the tsc/test results — stated so the step is a judgement, not a skip. The paper Dashboard tab's balance figures are untouched; the main Dashboard and AI pages are excluded.

## 4. DOCUMENT SET (architecture)
Scope (this file) · pre-audit · completion report · BATCH_CATALOG · PHASE_HISTORY · System Manual (money-held section: OBJ-3 outcome, OBJ-7 method) · System Impact Map (OBJ-2 check, OBJ-6 alert, OBJ-5 resolver) · RUNNING_ISSUES (`#614` proof leg, `#618` four follow-ups, `#620`) · SPRINT_TO_LIVE_PLAN row 87a · CHANGES_AND_FIXES (judged) · ADJUSTMENT_FRAMEWORK (judged — OBJ-7 is a measurement method) · memory files · task list row.

## 5. FOR LANGSTON TO ATTACK
1. §0's NO — is there a proof in either report I have read past?
2. The three invariants: is I1-I3 the right definition of "the balance is right", or is a cash identity missing that paper can support?
3. OBJ-3 framed as a KD-34 decision rather than a defect — is that the right rule-24 outcome?
4. The class: `architecture`, contingent on OBJ-3.
