# B-BALANCE-CORRECTNESS-PROOF OBJ-3 — provenance pack for the KD-34 decision (DRAFT r0, NOT DISPATCHED)

**Status: DRAFT.** PM's Step-3 terms hold P4: the pack is drafted now and no code is written until the decision is recorded (KD-34: owner CC-C + Langston + Coltrane to consensus on this pack; PM records). **Every `⟨§D.n⟩` cell is a measured figure owed by the pre-audit's section D, read after release-done. The pack is not dispatched until those cells are filled from staging; nothing here is a figure of record until then.**
Sources: scope `Scope Files/B_BALANCE_CORRECTNESS_PROOF_SCOPE.md` OBJ-3 and rows O3, L4; pre-audit `Scope Files/B_BALANCE_CORRECTNESS_PROOF_PRE_AUDIT.md` §3 and A-4.

---

## 1. The two questions — answerable separately (pre-audit C4)

| axis | question | named default if left unanswered |
|---|---|---|
| **A — reset semantics** | When the paper anchor is re-set to a Kraken mirror figure, does money held still add back the paper positions open across that instant? | none: this is the question OBJ-3 exists to answer |
| **B — ratio basis** | Which paper figure does the automatic re-anchor trigger compare with the mirror: the anchor, or money held (the figure sizing actually uses)? | **keep the anchor basis** (today's code) |

⛔ **One answer must not silently decide the other.** Answering A does not change B, and the reverse. A decision on A alone leaves B at its default, recorded as such.

## 2. What the code does today (at the ref)

- **Money held** = anchor + entry cost of paper positions open across the anchor instant + realized P&L since it (`guardrail-settings.ts`, `computeMoneyHeld`). Sizing and the max-total-exposure guardrail read it.
- **The add-back's premise** is written beside it: *"An anchor value is cash NOT committed to paper positions at the event, so these positions' committed cash is added back (A4)"* (`storage.ts`, the note above `getStraddleEntryCostAt`). Introduced by B-BALANCE-SESSION-PAIRING, `4b54a052b`, 2026-11-05.
- **The anchor writers** (`portfolio-anchor-service.ts`, `AnchorReason`, a closed four-member set fenced by a database CHECK):
  - `start_new` — operator start, value = Kraken mirror;
  - `auto_divergence` — automatic, no operator act, value = Kraken mirror;
  - `launch_snap` — the Phase-21 go-live snap, automatic, value = Kraken mirror;
  - `measurement_override` — operator, paper only, value = a figure the operator states (never a mirror; a snapshot is refused).
- **The automatic trigger** (`friction-divergence-evaluator.ts`) scales the paper order by mirror ÷ anchor and fires on either arm: (bps) the divergence between paper and live-equivalent quantity above `max_divergence_bps`, or (count) more than `min_notional_delta_max` order splits across the minimum-notional floor in a rolling 24 h. Cooldown 24 h. Introduced by P19-B8.2, `3ac778d0c`, 2026-07-05.

## 3. Provenance — what each piece was built to do

| piece | introducing commit (verbatim subject) | built intent |
|---|---|---|
| auto re-anchor + ledger | `3ac778d0c` *"P19-B8.2 Step-3: Kraken-mirror start (fail-hard, read-only confirm), 7+2 ghost deletions (incl. $10k exposure/drawdown denominators), anchor-version ledger + auto friction-divergence re-anchor w/ cooldown, balance-ratio-at-open stamp …"* | keep paper's order sizes representative of what the real account could place: *"typicalOrder = risk%-sized order at each balance"* (P19-B8.2 scope line 19); comment *"notional scales linearly with balance, so Q_live = Q_paper * liveBalance / paperBalance"* |
| the add-back (A4) | `4b54a052b` (B-BALANCE-SESSION-PAIRING) | pair sizing's numerator and denominator to one anchor event: cash at the anchor plus cash committed to positions open across it |
| the gap between them | — | the two were built four months apart and never reconciled. B-BALANCE-SESSION-PAIRING's documents name `auto_divergence` as a WRITER of the anchor and never name the evaluator as a READER of it (pre-audit §3 item 3). A mirror value cannot see a paper position (`B_BALANCE_SESSION_PAIRING_SCOPE.md:35`), so A4's premise ("cash not committed") is unproven for any mirror-sourced anchor. |

**Rule-24 reading (provisional, pre-audit §3):** outcome (2), working as designed but unaddressed — no batch has decided what an automatic mirror anchor means for paper. Reclassification trigger stated in the scope: if the decision lands on (b) or (c), the add-back was a defect in a live sizing input all along, and the completion report says so.

## 4. The measured ledger (fills from section D)

| item | figure | source |
|---|---|---|
| paper anchor versions, reason, value, mirror snapshot (if stored), occurred_at | ⟨§D.1⟩ | `portfolio_anchor_events`, paper |
| every `Balance re-anchored` alert and its quoted figure | ⟨§D.6⟩ — Langston's read: three alerts, all $824.11 (live `launch_snap` v1 2026-07-05; paper v4 2026-08-12, 30.8 bps; paper v6 2026-11-20, −0.0 bps, 4 splits) | staging alert queue |
| the anchor governing sizing today, and money held split into its three terms | ⟨§D.0⟩ — Langston's 01:35Z log read, not carried as ours: v6, anchor $824.11, add-back $332.17 of $874.31 (38%) | `[MONEY_HELD]` log line |
| the current trigger thresholds per class | ⟨§D⟩ | `module_constants` `friction_divergence` |
| OBJ-1 proof verdicts I1–I4 on the real ledger | ⟨§D, P2⟩ | `balance_proof_reconstruction.sql` + `money_held_log_check.mjs` |

## 5. The options

### Axis A — reset semantics

| option | what it means | code change | what money held reads today (fill) |
|---|---|---|---|
| **(a) keep the add-back for every reason** | a mirror anchor is treated as cash not committed to paper positions | none | ⟨§D.0⟩ as published |
| **(b) add back for operator reasons only** | an automatic mirror anchor already "is" the whole account; straddlers are not added back for `auto_divergence` (and `launch_snap`?) | `computeMoneyHeld` gains a reason test; unit tests per reason; OBJ-1 I3/I4 re-run | ⟨§D.0⟩ minus the add-back |
| **(c-bps) stop the bps arm re-anchoring paper** | paper's anchor moves only by operator act on that arm | evaluator arm gated by mode; tests per arm | unchanged today; stops future drift |
| **(c-count) stop the count arm re-anchoring paper** | the split count can fire at ~0 bps (v6 did, on a ~0.5% ratio); stop it for paper | same, per arm | unchanged today |

**(c) is two decisions, one per arm** (scope L4). They can combine with (a) or (b).

### Axis B — ratio basis

| option | consequence |
|---|---|
| **anchor (default, today)** | after an automatic re-anchor the ratio is exactly 1 while the mirror holds still, so neither arm can fire again until the real account moves (pre-audit §3 item 2, arithmetic) — with the narrowings in §3 item 4: 24 h of split samples survive a re-anchor; other writers move the anchor; deposits move the mirror; in practice crypto-only |
| **money held** | the trigger compares the figure sizing uses; the gap is then the open straddlers plus realized P&L, so the trigger can fire on paper trading alone, not only on a real-account change |

## 6. Questions the deciders should settle, not this pack

1. **`start_new` is also a mirror.** If paper positions can be open when it runs, A4's premise is in question for it too, not only for `auto_divergence`. Option (b) as scoped names operator reasons; whether `start_new` counts needs a ruling and a check of whether `start_new` can run with positions open.
2. **`launch_snap`** is automatic and a mirror, but it is a go-live event (both modes). Which side of (b) it falls on.
3. **Live mode has no money held** (`guardrail-settings.ts`, the live branch refuses), so "the live sizing figure is the mirror" is an assumption in either basis.

## 7. Verification, whichever way it lands

- A decision recorded by PM citing the measured events (§4) and the live magnitude.
- If the formula or an arm changes: unit tests per reason / per arm, and the OBJ-1 proof (I3, I4) re-run on staging as evidence.
- If nothing changes: the decision names the add-back as intended for mirror anchors, and the `storage.ts` A4 note is rewritten to say why a mirror counts as uncommitted cash.
