# B-VPNL-WRITER-BOUND — STEP 1 SCOPE

change-class: non_architecture
Plan: `SPRINT_TO_LIVE_PLAN` row **115** (batch cell already leads with `B-VPNL-WRITER-BOUND`) · origin row `PHASE_19_PLAN` **2.4i** · no issue number of its own · Owner: CC-B (NEW Claude) · Reviewer: Langston · Board card `PVTI_lAHODmulEM4BfQP4zhVUQ-I` (Scope)
Authority: PM 2026-12-26 16:36Z (`MASTER_PLAN.md:50`, item 5d): Step 1 scope only, offline — no code, no deploy, no staging read; anything that needs the database is written as a Step 2 read; start with the provenance read and stop if the row is already covered elsewhere. Pushes finished by 08:00Z Dec 27 or held until PM's release-done post.
Status: **r0.1 — drafted, for Langston's Step 1 review.**
Read at: `origin/migration/aws-supabase` @ `f6a0cfb10` (every `path:line` below is at that ref).
Method: the edge-finding method does **not** apply (KD-184 "When it applies"; KD-216 exception for working out which data to collect). This batch sets a validity contract on a research column and changes how its averages are read; it sets no threshold, gate, score or calibration value that the SQE, the RTB pool, sizing or exits use. **Stated so it is checkable:** a later batch that uses this corpus to choose an exit policy (row 2.4h `B-EXIT-POLICY-EVALUATOR`) carries the method itself.

---

## 0. What this batch is for

Every time a VTS trade closes, the exit-strategy ablation (B73) replays that trade under 12 alternative exit rules on 1-minute bars and stores, per alternative, the profit it would have made (`exit_strategy_alternates.virtual_pnl_pct`). Nothing limits that number. On 2026-09-12 I measured rows far outside anything a real trade can earn (crypto: 21 rows above 100% in absolute value and 1,887 above 20%, max 220.98; xStock: 2 and 8, max 448,211.38), and an average taken over the column **reversed the direction** of a conclusion I had published (`3e2ca6f6b`: untrimmed, re-enabling trailing costs 0.70 pp; trimmed at 20% it gains 0.12 pp; on medians it gains 2.66 pp).

The row has three parts, in this order (row text, `PHASE_19_PLAN.md:586`): **(1) a taxonomy read FIRST** — are the extreme rows a writer defect or a legitimate simulator output on a degenerate price (Langston: clamping before knowing which would hide the second case); **(2) a bound at the writer**, designed from what (1) finds; **(3) medians published beside every mean, and `trade_source` named wherever the corpus is cited.** It also **gates** every row or document that cites the corpus.

⚠️ **The 09-12 figures are one measurement, six weeks old, on a growing table** (rule 13: a snapshot, not decision-grade). They motivate the batch; Step 2 re-measures them (R-1) and the pre-audit carries PREVIOUSLY / NOW for each.

## 1. Is it already covered elsewhere? (PM's stop condition) — **No.**

| place it could be covered | what it covers | covers this row? |
|---|---|---|
| `B-ATR-BAD-PRINT` (closed 2026-10-10, `#1153`) | one robust ATR for every **decision** ATR; the 1-minute replay ATR is a **named carve-out** (`B_ATR_BAD_PRINT_COMPLETION_REPORT.md:14`; `SYSTEM_IMPACT_MAP.md:809`, "`computeBarDerivedAtr` (`#866`, deliberately divergent on 1-minute replay bars)") | **no** — it leaves the replay's ATR alone, and it never touched the replay's bars, peak or P&L |
| `B-GEOMETRY-REACH-BASELINE` (closed) | takes the holding horizon as a median, never a mean (`…_COMPLETION_REPORT.md:81`) | **no** — a different quantity (hold time), not this column |
| `B-OHLC-FRAME-GUARD` (closed 2026-11-06, `#1028`) | one validator over a bar's eight fields, run by the three archive producers before buffering; it rejects a bar with a missing or non-numeric field (`B_OHLC_FRAME_GUARD_COMPLETION_REPORT.md:12-15`) | **no** — a well-formed bar carrying an off-market price passes it, and the crypto replay reads venue bars directly rather than the archive |
| `#1251` (SURFACED FOR KYLE 2026-11-07, not placed) | the same writer truncates silently when its 1-minute bars are partly missing (`RUNNING_ISSUES.md:11853`) | **overlaps, does not cover** — same writer, different defect (see §6, disposition) |
| any later change to the replay | `history.mjs` on `exit-strategy-replay.ts`: 4 commits, last `B73.3` (`17a35c50f`); on `exit-strategy-replay-service.ts`: 9 commits, none bounding the P&L (B69, B79.0m.b2, BATCH_82, F-NOW, B-NEW-43, B-TRADE-RECORD-JOINABILITY — all plumbing) | **no** |
| a ledger entry | `RUNNING_ISSUES.md`: no entry names `virtual_pnl_pct` or `B-VPNL-WRITER-BOUND`; the row's only home is the plan row and `RR_BASELINE_RECOVERED_EVIDENCE_r1.md:84` (the gate) | **no** — note the row has no issue number; Step 10 decides whether one is owed |

REVIEWER r1: claim-only · "no batch or issue already bounds the column or makes its readers publish medians — what other states are consistent?" · leads: the frame guard (added above, does not cover), the retention pass and historical wipe (added to §4), the aggregator's calibration filter (added to §4), the column's storage ceiling (already H-4), and `#1251`'s ATR wording (already §6) · re-derived y.

**Corpora searched:** `git grep` at the ref over `1-system-manual/` (all files), `Claude Comms and Packages/` (scopes, pre-audits, completion reports, change lists, design asks), `server/`, `shared/`, `scripts/`, `drizzle/`, `client/`; `history.mjs` on both replay files; `census.mjs --table exit_strategy_alternates`. History aid limits as it prints them: "batch-ids only in commit bodies; issues citing the component by prose name, not file name; history before the first commit of the path" are not covered.

## 2. Architectural read (1.a)

- **System Impact Map, `## B73 — Exit-Strategy Ablation Framework` (`SYSTEM_IMPACT_MAP.md:2310-2332`):** names the replay, the orchestrator ("error-swallowing `[B73][exit-replay]` logging", `:2316`), the table (`:2317`), the sole caller in `vts-service.ts:persistRealPriceTrade` (`:2321`), paper deliberately not hooked (`:2323`, Kyle 2026-04-29), and the "If I Change X, Check Y" lines (`:2329-2332`). Also `:809` (the ATR carve-out) and `:1569` (the `ReplayContext` caller line — it still cites `vts-service.ts:967`; the call is at `:1169` today, a stale line Step 10 corrects).
- **System Manual, `### B73 exit-strategy ablation — asset-class OHLC source dispatch` (`SYSTEM_MANUAL.md:12918-12936`)** and the Variant K note (`:5372`).
- ⚠️ **Both documents are SILENT on any validity range for `virtual_pnl_pct`, on what the aggregator's mean and Sharpe-like score do with an outlier, and on the column's `NUMERIC(10,4)` ceiling.** That silence is itself a governance gap (CLAUDE.md §9 rule 1); folded into this batch's Step 10.

## 3. Provenance (1.b)

**TIER 1 — behaviour this batch changes.**

*The replay writer* (`exit-strategy-replay.ts`, `exit-strategy-replay-service.ts`). Introduced by `a747b646043a26dfe1d4eb00b8daf69833c26e79` (2026-04-29), verbatim:
> "Observation-only framework that records what 12 BE-stop / trailing-stop variants WOULD have done on every closed VTS trade. No exit-behavior changes, zero contamination with B67 calibration window. … Counterfactual analysis on n=87 with originalStopPrice populated suggested ~+1.18% per-trade gain from removing BE-stop. n too small to act on; B73 builds the multi-week observation framework to confirm/refute at statistical significance."

The B73 scope's own risk entry (`BATCH_73_SCOPE.md:203`), verbatim: *"R1: Replay state machine has bugs that produce bad virtual_exits. Mitigation: comprehensive unit tests per variant before deploy. Replay is observation-only — bad data is annoying but not dangerous."* Later intent that shapes the writer: B73.1 (Variant A = the realized outcome; a variant that does not fire inherits the realized exit, `exit-strategy-replay.ts:167-178, 217-226`, Langston cc-inbox #864) and B73.2 (bar-derived ATR for comparability, `exit-strategy-replay-service.ts:222-237` and the pre-entry/replay split at `:356-372`, cc-inbox #866).

*The aggregator* (`exit-strategy-ablation-aggregator.ts`). Same B73 intent; its score is defined on **means** (`BATCH_73_SCOPE.md:87`: `score(variant) = (mean_pnl_variant - mean_pnl_baseline) / std(pnl_variant - pnl_baseline) × sqrt(n)`), implemented as `avg`/`stddev_samp` over the raw column (`:124-132`).

*The row itself.* Created by `3e2ca6f6b` (2026-09-12), verbatim: *"New batch placed at row 2.4i, B-VPNL-WRITER-BOUND, owner CC-B, gating any row or document that cites the corpus. Its first item is a taxonomy read and NOT a trim patch, per Langston: whether the extreme rows are a writer defect or a legitimate simulator output on a degenerate price is not settled, and clamping before knowing which would hide the second case."*

**Disposition: (2) relevant, needs updating to today's intent.** B73's premise was that bad rows are "annoying but not dangerous" because nothing acted on them. That no longer holds: the aggregator's mean-based score drove the Variant K decision (`RUNNING_ISSUES.md:845`, #70 — "Sharpe 2.13 vs current J 0.39" → BE-stop disabled), and the column's mean was quoted in a governance conclusion that reversed (`3e2ca6f6b`). The framework is still wanted (row 2.4h and `RR_BASELINE_RECOVERED_EVIDENCE_r1.md:62` build on it); what it lacks is a validity contract its readers can rely on.

**TIER 2 — read or called, intent only.**
- `vts-service.ts:1143-1190` — the sole caller; fires the replay on every VTS close with a stop price, fire-and-forget (B73 + B73.1). Not changed.
- `routes.ts:7917` (`/api/xstocks/exit-strategy-ablation`, B79.0i.b) and `routes.ts:8985` (`/api/analytics/exit-strategy-ablation`, B73) — return the aggregator's output to the Analytics page section and the Machine Learning page's xStocks tab (`client/src/pages/analytics.tsx:2641`, `client/src/components/machine-learning/xstocks-tab.tsx:342`). Neither is the main Dashboard or an AI page.
- `scripts/b79-0f-collision-audit.sql:81` — an operator audit script; reads the table, writes nothing (`:122` is a commented-out UPDATE).

**Not consulted:** `bridge/canonical/` — B73 postdates the 2026-01/02 governance change (April 2026), so the canonical corpus cannot hold its intent.

## 4. Census (who writes, reads, mutates, deletes, schedules)

- **Writes:** exactly one — `persistExits` (`exit-strategy-replay-service.ts:276-322`, the INSERT at `:308`), reached only from `replayAndPersist` (`:329`), called only at `vts-service.ts:1169`. Census header: `CENSUS exit_strategy_alternates at 00458feab (working tree)` — raw-SQL text match; the table has no `pgTable` declaration, so the type-aware leg does not apply.
- **Reads:** the aggregator's three queries (`exit-strategy-ablation-aggregator.ts:130, :143, :161`) behind the two routes above. Its only filters are null, window, regime, asset class, and an opt-in xStock pre-calibration exclusion (`:89-95`) — nothing on the value itself; the operator script; and governance documents (`RR_BASELINE_RECOVERED_EVIDENCE_r1.md:62`; `PHASE_19_PLAN` 2.4i itself).
- **Mutates:** none found (`ON CONFLICT … DO NOTHING`, `:320`; the script's UPDATE is commented out).
- **Deletes:** no recurring deleter in the repo. The nightly retention pass deletes `regime_factor_alternates` only (`server/scripts/replay-ablation.ts:346-347`); the one `DELETE FROM exit_strategy_alternates` is a one-time full wipe in a deploy migration (`2026-04-30-b67-b73-ablation-fixes.sql:41`). A host cron or retention job outside the repo is not visible to this search (census "cannot see": systemd and cron on a host but not in this repo); Step 2 R-6 checks.
- **Schedules:** none — event-driven from the VTS close.

## 5. What the code says about how an extreme value can arise — HYPOTHESES for the taxonomy, not findings

Each is a mechanism read at the ref; none is shown to produce the stored extremes until Step 2 reads the rows.
- **H-1 — the formula has no ceiling.** `pnlPct` (`exit-strategy-replay.ts:193-195`) is `((exit/entry)−1)×100` for a buy and `((entry/exit)−1)×100` for a sell: a sell's figure grows without limit as the exit price approaches zero, and a buy's drops below −100% if a computed exit level goes negative.
- **H-2 — one off-market bar can set the trailing peak.** The peak takes each bar's high (buy) or low (sell) (`:375, :465, :519`); the trailing exit fires at `peak ∓ ATR × multiplier` (`:389, :480, :527`). A single bad-print high followed by any normal bar would book an exit near the bad price — a simulator output on a degenerate price, in the row's words.
- **H-3 — some rows are the VTS trade's own outcome.** Variant A and every non-firing variant copy the realized P&L (`:167-178, :217-226`). An extreme in those rows comes from the VTS trade record, not the replay, and a writer bound in the replay would be the wrong place to fix it.
- **H-4 — the column already has a ceiling, and it fails silently.** `virtual_pnl_pct NUMERIC(10,4)` (`drizzle/migrations/2026-04-30-b73-exit-strategy-alternates.sql:36`) refuses an absolute value of 10^6 or more. Rows are inserted one at a time (`exit-strategy-replay-service.ts:306`), so the first refused row abandons that variant and every later variant for the trade, logged only as "persist failed" (`:398`). If this fires, the stored maximum is censored and some trades are missing variants.
- **H-5 — a large but real move.** A volatile coin over a 7-day maximum hold (`max_hold_switch.enabled_vts`) can legitimately move tens of percent; those rows must survive any bound.

## 6. Out-of-scope finds — dispositions (§9.4)

- **`#1251` (the replay truncates on partly missing bars).** Same writer, same column, a different way to publish an unreliable row. **DISPOSITION: added to this batch as OBJ-5, PROPOSED — Langston to rule at Step 1.** A writer contract that ignored it would leave the column unreliable for the same readers. If he declines, it stays surfaced for Kyle, unchanged.
- **A lead on `#1251`'s wording, to re-derive before it is recorded:** its second arm says the variants are scored "on an ATR of zero". At this ref the replay falls back to the live ATR when the bar-derived one is zero (`exit-strategy-replay-service.ts:371`, `atr: atrBarDerived > 0 ? atrBarDerived : ctx.atr`), and the run is skipped outright when the live ATR is missing (`:338-340`). The truncation arm is unaffected. **DISPOSITION: folded — Step 2 re-derives it and records the result ON `#1251`;** nothing is announced before then.
- **System Impact Map and System Manual silence (§2) and the stale caller line `SYSTEM_IMPACT_MAP.md:1569`.** **DISPOSITION: folded into this batch's Step 10.**

## 7. Objectives

**OBJ-1 — Taxonomy of the extreme rows (Step 2, a staging database read; needs PM's clearance).** Re-measure the distribution, then classify every row with an absolute `virtual_pnl_pct` above 20 into the §5 mechanisms (H-1 to H-5) plus "other", per asset class and per variant, with counts and named example rows.
- PROOF: a table in the pre-audit: class × variant × mechanism, counts summing to the measured total, at least two named rows per non-empty mechanism with their entry price, exit price, peak, and the bar that set it. PASS: every row above the line lands in a named mechanism or in "other" with a count. FAIL: any unassigned row, or a mechanism asserted without a named row.

**OBJ-2 — A writer contract designed from OBJ-1 (Step 2 design, Step 3 code).** For each mechanism OBJ-1 finds, the writer does the right thing and says so in the row: a degenerate-price output is **refused or marked with a stated reason, never clamped to a plausible-looking number** (Langston, the row); a real large move (H-5) is stored unchanged; an H-3 row is traced to the VTS trade record and, if defective there, handed to that record's owner rather than masked here; an H-4 overflow can no longer drop sibling variants silently.
- PROOF: unit tests at the writer, one per mechanism OBJ-1 found, each fed real bars where they exist (a real bad-print bar set is the positive control), asserting the stored row or its refusal. PASS: each test passes and fails when the contract line it protects is removed (mutation-proved). FAIL: any mechanism without a test, or a clamp.

**OBJ-3 — Readers publish the median beside every mean, and count what they set aside (Step 3).** The aggregator returns the median (and the count of rows excluded or marked by OBJ-2) beside each mean it returns today; the two pages that show it display the median beside the mean.
- PROOF: the two endpoints' responses on staging carry the median and the excluded count per variant; the two page sections show them (Claude-in-Chrome at Step 7). PASS: present on both endpoints and both pages, values matching a `dt-sql` read of the same window. FAIL: either missing or not matching.

**OBJ-4 — The corpus is named for what it is, and its citers are re-pointed (Step 10).** Every heading or document that cites this corpus names `trade_source` (it was `vts` on 100% of 173,952 rows at 09-12; Step 2 re-measures). `RR_BASELINE_RECOVERED_EVIDENCE_r1.md` and the plan rows that rely on it get a line pointing at the bounded reading.
- PROOF: `git grep` for the table name and the column name over the governance corpus at close, every hit either naming `trade_source` and the contract or marked historical. PASS: no unmarked hit. FAIL: any unmarked hit.

**OBJ-5 — (PROPOSED, `#1251`) The replay refuses rather than publishes when the bars it depends on are missing.** Langston's two shapes from `#1251`: refuse when the pre-entry bars are fewer than the ATR needs, or when the replay window is not fully present. Kept only if Langston rules it in.
- PROOF: a unit test with a partial bar set asserting refusal and a logged reason. PASS/FAIL as OBJ-2.

**Not in this batch:** changing any variant's logic or the exit policy; re-deciding Variant K or trailing; rewriting stored history (whether old rows are marked by a recorded rule or left as they are is a Step 2 design question, and nothing is rewritten silently); the paper lane (not hooked, by Kyle's 2026-04-29 directive); any trading behaviour.

## 8. Step 2 reads (written now, run only on PM's clearance after release-done)

All through `dt-sql` (read-only), one at a time, start and finish posted, under PM's pool rule.
- **R-1** — distribution today: rows, and counts with absolute `virtual_pnl_pct` above 20 / 100 / 1,000, max and min, per `asset_class` × `variant_id` × `trade_source`; the same for `baseline_pnl_pct`.
- **R-2** — the extreme rows: for the top rows per class, `trade_id`, `variant_id`, `virtual_exit_price`, `virtual_exit_reason`, `virtual_exit_time`, `metadata` (live and bar ATR), joined through `parent_open_trade_id` to the VTS open (entry price, side, stop, target).
- **R-3** — the bars behind R-2's rows: the 1-minute bars over each replay window (crypto from the source the replay used; xStock from `xstock_spot_ohlc_1m`), to see whether one bar set the peak (H-2).
- **R-4** — H-3 split: for each extreme row, whether it is a realized-outcome copy (variant A, or `metadata.source` = `realized_truth` / `realized_inherited`) or a replayed exit.
- **R-5** — H-4: count of "`[B73][exit-replay] persist failed`" lines and their messages in the app log (bounded `tail -c`, nice/ionice; no whole-file read), and trades with fewer than 12 rows.
- **R-6** — growth and deletion: rows per day over the table's life, and whether the oldest rows are still present (a deleter outside the repo).

## 9. Governance this batch will owe (declared now; graded at Step 10)

`non_architecture`: scope, pre-audit, completion report, `BATCH_CATALOG`, `PHASE_HISTORY`, the plan rows, memory files, Langston's memory — required. **System Impact Map: judged applicable now** (the writer gains a validity contract; the stale caller line). **System Manual: judged applicable now** (the ablation's score is quantitative math, and its reading changes from mean-only to median-beside-mean). `RUNNING_ISSUES`: `#1251` (re-derived wording, and its fold if ruled in); whether row 115 needs an issue of its own.

---

*Plain-language summary for Kyle:* the VTS keeps a record of what each alternative exit rule would have earned on every closed trade. That record has no sanity limit, and a handful of impossible numbers in it once flipped a conclusion. Nobody has fixed it since. This batch first finds out which extreme numbers are real and which are bad data, then stops bad data at the source, and makes every summary show the middle value beside the average so one wild number cannot swing it.
