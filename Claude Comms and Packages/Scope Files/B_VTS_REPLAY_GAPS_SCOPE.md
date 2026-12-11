# B-VTS-REPLAY-GAPS — SCOPE

change-class: architecture
owner: CC-A (OLD Claude) · plan: `SPRINT_TO_LIVE_PLAN.md` "CC-A list" row 4; `MASTER_PLAN.md` OLD Claude item 5 · issues: `#1265`, `#1266` (both slotted by Kyle via PM Claude 2026-11-22, KD-114, Discord `1574135433917505748`); row 152 OBJ-5(c) added to `#1265` on 2026-12-07 (§9.4 disposition 2) · order: MASTER_PLAN line 30 lets item 5 run while item 4 (row 119a, B-TICKER-OUTAGE-HOLD) waits on CC-B's row 119.
facts cited at: `origin/migration/aws-supabase` = `4b2af9fb97025ab03a766be1c0aead16f768099a`. Staging reads were made with `dt-sql` (read-only role) on 2026-12-11; each is marked with its population.
**r2 (2026-12-11): amended to Langston's Step-1 ruling (Discord `1580746242445811870`): PROCEED on OBJ-1, 2, 3, 5 with five conditions written into those objectives; OBJ-4's rule change held; OBJ-6 folded into OBJ-1.**

**Why architecture:** it changes what the nightly ablation replay records as an outcome and where it reads that outcome from (System Manual "B67.0" replay semantics, System Impact Map B67.0 block), adds a deferral state for rows whose VTS trade is still open, adds durable skip counters at three correlation sites, and rewrites existing ablation records through a reviewed write. No trading decision changes: the replay and the correlation collector are observation paths over the VTS, which is not the trading pipeline (CONDUCT §4).

---

## 0. What the batch is for (plain language)

Every night the replay goes back over the VTS's ablation records and writes down how each trade actually turned out, so Phase 25 can tell which regime factors helped and which hurt. Two things are wrong with it today. It looks too early: a record written when its VTS trade opens is checked that same night, finds no closed trade, is labelled "real trade rejected" and is never looked at again. And when it does find the trade, it reads the outcome from a copy of the trade that never stores an outcome, so every matched trade is written down as breakeven with zero profit.

**Finished outcome:** a record whose trade is still open waits until the trade closes; a matched record carries the trade's real result (won, lost or breakeven, with its profit and exit reason); the records already mislabelled are re-checked against the real results where those results still exist; and every time the correlation collector skips a thin xStock symbol, it is counted rather than only written to a log that rotates away.

**The line for Kyle (PM may use it as written):** *"The nightly replay that scores the VTS's regime-factor records has two faults: it gives up on trades that have not closed yet, and it scores every trade it does find as breakeven because it reads a copy of the trade that never holds the result. This batch makes it wait for the close, read the real result, and re-score the records it got wrong. It changes no trading decision."*

---

## 1. What the replay does today (at the ref)

| piece | where | what it does |
|---|---|---|
| nightly job | `server/scripts/replay-ablation.ts`, `runReplayAblation` (:84); cron 04:00 UTC | four passes over `regime_factor_alternates` |
| active-signal pass | :134-152 | marks active-signal rows `unreplayable_active_no_signal_id_join` with a completed time |
| VTS pass, selection | :193 (`isNull(replayCompletedAt)`), :196 (`limit(5000)`) | takes up to 5,000 VTS rows not yet completed; **no filter on whether the row's trade has closed** |
| VTS pass, match | :204 `findMatchingTrade(...)` → `factor-replay-core.ts:236-254` | DB index first, trade files only if the DB has no hit; closest entry within ±5 min (:243) on (asset class, symbol, strategy) |
| VTS pass, no match | :213-233 | writes `unreplayable_real_rejected` **and** `replayCompletedAt` (:233), so the row is never selected again (:250 says so in its own log line) |
| VTS pass, match | :244 | writes `computeReplayOutcomeFromTrade(...)` and the completed time |
| DB trade index | `factor-replay-core.ts:164-228`, `loadClosedVtsTradesFromDb` | reads `vts_open_trades` `WHERE closed = true` (:180), non-shadow, opened since the 2026-05-11 cutoff (:69); profit from `ctx.netProfit ?? ctx.net_profit ?? ctx.netPnl ?? null` (:202), exit reason from `ctx.exitReason ?? ctx.exit_reason ?? 'unknown'` (:203) |
| trade-file index | `factor-replay-core.ts:96-135`, `buildVtsTradeIndex(14)` (called `replay-ablation.ts:178`) | `logs/virtual_trades/YYYY-MM-DD.json` for the last 14 days, closed trades only |
| outcome | `factor-replay-core.ts:294-308` | `Number(trade.netProfit ?? 0)` (:299); `classifyTradeOutcome` (:281) gives won ≥ 0.005, lost ≤ −0.005, else breakeven |
| retention delete | `replay-ablation.ts:258-261` | `getConstant('ablation_framework','b67_0_alternates_retention_days') ?? 90` (:260) |

**Why the DB copy holds no outcome.** `markOpenTradeClosed` (`server/services/vts-trade-persistence.ts:258`) sets only `closed = true`, `closed_at`, `state` and `updated_at`; it writes no profit and no exit reason, and its six callers (`vts-runner.ts:3566, :3637, :3833, :3920, :4371, :4708`) pass only the trade id. The table was built to hold OPEN trades across a restart (6542dccb6, B79.0g, 2026-05-10: "vts-runner trade-close: fire-and-log DELETE"); B79.0g-tx later turned the delete into this soft close. It was never an outcome store.

### 1.1 Measured on staging (2026-12-11, `dt-sql`)

| object · population | result |
|---|---|
| `regime_factor_alternates`, `source_type='vts_trade'`, `replay_completed_at` not null, all retained rows (oldest row in the table 2026-09-11 06:53Z; table 59,058 rows) | `admitted_breakeven` 30,749, every one `source = db`, every one `pnl_usd = 0`, every one `exit_reason = unknown`; `unreplayable_real_rejected` 27,857; **no `admitted_won`, no `admitted_lost`, no row sourced from the trade files** |
| closed non-shadow `vts_open_trades` since 2026-11-05 (crypto 7,176 · xStock 27,618) | 0 carry any profit key in `context`; the table has no profit column |
| trade file `logs/virtual_trades/2026-12-09.json` (455 entries, all `source: vts`) | xStock 379 of 409 carry `netProfit`; crypto 38 of 46. Files are still written daily (254 files, latest 2026-12-10) |
| `exit_decision_archive` against closed non-shadow VTS trades since 2026-11-05 | crypto 1,129 of 1,345 have an archive row (1,128 with `pnl_pct`); xStock 7,119 of 10,904 (7,110 with `pnl_pct`) |
| `#1265`'s own measurement (2026-11-22) | of 1,370 xStock real-rejected rows since 11-05, 1,347 had their trade close AFTER the replay marked them, 0 before, 23 still open |

**Rule-24 outcome of the matched-row finding: (2) working-as-designed-but-unaddressed, not (1).** The loader's own header (`factor-replay-core.ts:160-162`) says a missing profit is "derived as 0 (will mark `breakeven`)", and no write site can put a profit key in `context`: the only write of `vts_open_trades.context` is the open-time INSERT (`vts-trade-persistence.ts:191-215`), and the four UPDATE sites (`:249`, `:260`, `:295`, `:338`) touch only `state`, `closed`, `closed_at` and `updated_at` (Langston re-derived this at `71122e875`, 2026-12-11). So OBJ-2 is not a silent bug fix: it is a decision B-NEW-33 left unmade once the DB came to hold every trade, now made here.

**Positive control for the zero:** the same query counts `pnl_usd` present on all 30,749 breakeven rows (`has_pnl_key` = 30,749), so the field exists and the zero is its value, not a missing key. The reach of the fault matches B-NEW-33's own completion record: in May the DB index sourced about 10 % of matches and the trade files about 90 %, and won and lost outcomes existed (4,557 and 7,272). Once the DB came to hold every trade, the DB always matched first and every outcome became zero.

---

## 2. Provenance read

- **`bridge/canonical/`:** consulted; `git grep -i -l 'ablation\|replay'` over the 14 files returns nothing (control: the same grep for `regime` hits three of them). The component postdates the corpus (B67.0, April 2026), so there is no original-intent text there. That absence is the finding.
- **105d2b535 (2026-04-28, B67.0)** — "nightly replay job computes counterfactual outcomes from the actual price paths". The intent is a real outcome per record. Introduced `unreplayable_real_rejected`.
- **892da2f27 (2026-05-15, B-NEW-33)** — "the cron left unmatched rows pending forever so the same 5000 unreplayable signals re-fetched nightly with no progress." The fix marked unmatched rows completed and made the DB primary. Its scope (`B-NEW-33_SCOPE.md:34`) expected `replay_outcome.pnl_usd (actual realized P&L)`. **So both faults come from one decision that was right about the workload and wrong about two facts: that an unmatched row means a trade that never happened, and that the DB copy carries the result.** The bounded workload B-NEW-33 bought must be kept.
- **bd76492b4 (2026-11-05, B-XSTOCK-CORRELATION-COLLECT)** — added the class guard to the DB index and removed the legacy matcher (`DELETED_COMPONENTS_LOG.md:1416`); introduced the median-gap `inferIntervalMinutes` rule behind `#1266`.
- **Ledger search (§9.5(b-ii)):** `#596` (OPEN, owner CC-B, HOME row 122) asks which VTS outcome store is authoritative and whether the trade files are representative; `#599` (RESOLVED) records at :106 that the DB copy carries no outcome fields and the trade files are the only record of earnings. Neither records that the replay is scoring every match as zero. **That is a new insight and is recorded on `#1265`, cross-referenced to `#596` and `#599`; it is not a new issue.** The old "item 48" threshold bug is already fixed and unrelated.
- **Dispositions of the components whose behaviour changes:** the replay family (`replay-ablation.ts` VTS pass, `factor-replay-core.ts` index and outcome) is **(2) relevant, needs updating to today's intent** — its intent (B67.0, B-NEW-33) is a real outcome per record, and two facts it rested on stopped being true. The retention fallback is **(1) a defect** (a silent default on a DB-governed setting). `inferIntervalMinutes`'s median-gap rule is **undecided**: whether it is a defect depends on whether the xStock correlation factor feeds a trading decision (§6.4), which is why OBJ-4(b) is held.
- **Deliberate, not defects:** the 90-day delete of ablation rows is Kyle's call (`B_XSTOCK_CORRELATION_COLLECT_PRE_AUDIT.md:55`, A-8) and stays; only its hard-coded fallback is in scope (OBJ-5).

---

## 3. Objectives

**OBJ-1 — A record whose VTS trade is still open waits; it is not labelled real-rejected.** The replay tells "trade still open" apart from "no trade" and leaves the first pending, with an age bound after which it gets its own terminal label (not `unreplayable_real_rejected`), so the nightly workload stays bounded (B-NEW-33's reason). **The age bound is a DB-governed setting, so OBJ-5's rule binds it: it refuses when missing, with no `?? <n>` fallback** (Langston condition 4).
PROOF: (a) on staging, after one 04:00 run, every VTS ablation row whose trade was open at run time is still pending, counted against the open-trade list taken just before the run; (b) **the identical query over two windows, published together: the pre-deploy window, where `#1265`'s 1,347-of-1,370 is the known positive (expect a non-zero count of real-rejected rows whose trade later closed), and the first post-deploy week (expect 0)** — a zero inside the post-deploy week alone is unfalsifiable, because the fix empties that class by construction (Langston condition 5); (c) the pending queue stays under the 5,000 cap. **(a) is the release condition KD-186 r4 sets for row 152's replay of actual refusals: its result, window and query are recorded on `#1265` and in row 152's study-record pointer, so row 152 OBJ-5(c) can run once row 119a and CC-C's row 8a interface land. Running that accounting stays row 152's** (was OBJ-6; folded here so Step 8 cannot score it as a separate PASS with nothing implemented).

**OBJ-2 — A matched record carries the trade's real result.** The replay reads profit, exit reason and outcome from a store that records them at close. Candidates: `exit_decision_archive` by trade id, or the trade files. Step 2 chooses, and **the choice is replay-local: it decides which store the replay READS and does not declare a system-wide authoritative VTS outcome store, which stays `#596`'s (row 122, CC-B).** ⛔ **A third candidate, a close writer that stores the result on the trade row, adds a write to the VTS close cascade (`markOpenTradeClosed`, six callers) and is not an observation-path change: if Step 2 lands there, it goes to PM for Kyle and does not enter this batch.** No match that lacks a result may be written as breakeven: a missing result is its own state.
**Units (Langston condition 1):** `classifyTradeOutcome` bands at ±0.005 in FRACTION units (`factor-replay-core.ts:281-291`, its comment "0.005 = 0.5%"); `exit_decision_archive.pnl_pct` is in PERCENT (`vts-runner.ts:4355`, `(netPnl * 100).toFixed(2)`, written at `:3409`). OBJ-2 states the unit of whichever store it reads, converts at the read, and decides what happens to the field named `pnl_usd` that today holds a fraction (B-NEW-33's scope expected realized P&L; Phase 25 is its consumer).
**Result unavailable (Langston condition 2):** a match with no result in the chosen store is **terminal** with its own label, or **retried with a stated bound** (an age or attempt limit), so it cannot re-enter the 5,000-row pass every night — the unbounded re-fetch B-NEW-33 removed. Step 2 picks one and states the expected size of the class (the archive has no row for about 16 % of crypto and 35 % of xStock closes, §1.1).
PROOF: (a) **the unit is asserted directly**: a sample of matched rows traced to the store row, showing the stored value, the converted value and the band it fell in, including at least one trade inside ±0.5 %; (b) after deploy, matched rows show won, lost and breakeven in proportions that agree with the chosen store's own closes over the same window, **breakeven included**; (c) zero matched rows with `exit_reason = unknown` that the store has a reason for; (d) the result-unavailable class is counted and stays inside its stated bound.
*Disposition: folded into this batch (§9.4 disposition 1; Langston agreed 2026-12-11, no Kyle slot, because the batch is on Kyle's agreed list and the change is on an observation path). OBJ-3 depends on it: re-checking the mislabelled rows against a store with no outcomes would only turn them into more zero-profit breakevens. It restores what B67.0 and B-NEW-33 specified.*

**OBJ-3 — The records already wrong are re-checked.** The (a) `unreplayable_real_rejected` VTS rows and (b) zero-profit `admitted_breakeven` rows sourced from the DB are re-scored inside the window where the outcome store still holds their trades; rows outside it get a label saying their result is no longer available, not a guess.
**How (Langston condition 3):** re-queueing them through the nightly 5,000-row cap would take about 12 passes for the ~58,600 rows reported in §1.1 while the 90-day delete runs every night, so some would be deleted before being re-scored and the proof would not settle in one run. Step 2 states the expected re-queue count and picks between that and **a direct reviewed write that computes the outcome itself with the same core functions** (as `scripts/b-new-33-factor-backtest.ts` already does), which avoids the cap. **The re-check window is bounded by three retentions, not one:** the archive's hot retention, the trade files' retention, and the hard-coded 14-day trade-file index (`buildVtsTradeIndex(14)`, `replay-ablation.ts:178`) if the trade files are the store.
PROOF: before/after counts per outcome and class, with the write's own row count matching the selection; a sample of re-scored rows traced to their trade's recorded result.

**OBJ-4 — Every correlation skip is counted.** The three sites that skip a series (`eval-cycle.ts:1401-1427`, `signal-orchestrator.ts:1990-1991`, `vts-runner.ts:2979`) record each skip durably with symbol, class, reason and inferred interval. Pure instrumentation; ships in this batch.
PROOF: the counter shows TBLL-type skips on a day with gaps.
**HELD — the thin-symbol interval rule (was OBJ-4(b); Langston sent it back as a leg).** Whether to replace the median-gap rule (`server/core/metrics/pair-correlation.ts:134`, applied at `:168`) for thin xStock series is not decided here. Step 2 first answers §6.4 — does the xStock correlation factor feed a trading decision? If it does, changing the rule is not an observation-path change, needs the edge-finding-method skill, and becomes its own proposal for Kyle's list through PM; if it does not, Step 2 may propose it back into this batch with Langston. The measured gap is 5 of 3,182 xStock VTS trades (`#1266`), so holding it costs little.

**OBJ-5 — No silent default for the retention setting.** `replay-ablation.ts:260` refuses (alerts and skips the delete) when `b67_0_alternates_retention_days` is missing, instead of using 90 (`CLAUDE.md` §11; rule 23 fix-on-find).
PROOF: unit test with the constant absent shows the delete skipped and the refusal raised; staging run with the constant present deletes as today.

*(OBJ-6 — row 152's input — is folded into OBJ-1's proof clause above; the number is left as a gap so later citations stay unambiguous.)*

---

## 4. Dependencies and order

- Runs now under MASTER_PLAN line 30; row 119a stays next for me once CC-B's row 119 fix lands.
- OBJ-2's store choice is replay-local; the system-wide authoritative VTS outcome store stays `#596`'s (CC-B, row 122), and I tell CC-B which store the replay reads. A close-writer design goes to PM for Kyle, not into this batch.
- No deploy in 14:30-21:00Z; the replay runs at 04:00Z, so OBJ-1's first proof reads the morning after deploy.

## 5. Out of scope

- The 90-day ablation delete itself (Kyle, A-8). The Drift Dashboard's display of these outcomes changes as a consequence but is not redesigned here. The VTS's trading behaviour. Row 152's accounting (OBJ-6 only supplies its input). The main Dashboard and AI pages (Kyle 2026-10-19).

## 6. Open for Step 2

1. **How to tell an open trade from no trade — probably no id join at all.** `#1265` found crypto ablation ids do not join `vts_open_trades` (0 of 420), but the matcher never uses an id: `findMatchingTrade` keys on (asset class, symbol, strategy) and ±5 min (`replay-ablation.ts:199-211`), and `row.vtsTradeId` is only carried into the payload (`:241`). So the open-trade test may be the same key index built over `closed = false`, identical for both classes (Langston, 2026-12-11). Confirm at Step 2 before designing a crypto-specific join.
2. **Outcome-store coverage.** The trade files hold 455 trades on 2026-12-09 against roughly 970 VTS closes a day since 11-05; `exit_decision_archive` covers about 84 % of crypto and 65 % of xStock closes. Which store is complete enough, per class, is `#596`'s question and is measured, not assumed. The trade files use a different id form (`vts_PLTR_USD_…`) from the DB rows (`vts_xstock_spot_…_ctrtpss`), so an id join between them is not available.
3. **`exit_decision_archive` hot retention** bounds OBJ-3's re-check window; read the constant, do not quote it.
4. Whether the correlation factor feeds any trading decision for xStock. This decides the held interval-rule leg under OBJ-4; if it does, load the edge-finding-method skill and route the change to PM for Kyle.
5. **The unit of the chosen store and what happens to `pnl_usd`** (OBJ-2, Langston condition 1).
6. **Result unavailable: terminal or retried, and the bound** (OBJ-2, Langston condition 2).
7. **OBJ-3's route and window:** the expected re-queue count against a direct reviewed write, and the three retentions that bound the window (Langston condition 3).
8. The full census (writers, readers, schedulers, deleters) of `regime_factor_alternates` and the three correlation sites, with the audit aids.

## 7. Findings outside the objectives (§9.4)

| finding | disposition |
|---|---|
| every DB-matched replay outcome is zero-profit breakeven (§1.1) | folded into this batch as OBJ-2; recorded on `#1265`, cross-referenced to `#596` and `#599` |
| `?? 90` fallback on a DB-governed setting | folded into this batch as OBJ-5 |
| the System Manual says the replay "joins ablation rows to closed trades, records realized outcomes" and is silent on open trades and on where the result is read | folded into this batch: Step 10 System Manual update |
| the System Impact Map B67.0 block carries a stale Step-8 status | folded into this batch: Step 10 System Impact Map update |

REVIEWER: claim-only · "the replay records every DB match as zero-profit breakeven because the DB copy holds no result; an open trade's row is marked terminal and never retried" — named the objects and the other states they allow · two leads: the DB loader can carry profit if a close writer ever stores it in `context`, and an open trade's row can match a different closed trade on the same key within 5 minutes · re-derived y (the first by the staging census in §1.1, 0 of 34,794 closed rows carry a profit key; the second goes to Step 2's matching design).
