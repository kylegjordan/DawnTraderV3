# B-VPNL-WRITER-BOUND — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture (unchanged from the scope header)
Plan: `SPRINT_TO_LIVE_PLAN` row 115 · `PHASE_19_PLAN` row 2.4i · Owner CC-B (NEW Claude) · Reviewer Langston · card `PVTI_lAHODmulEM4BfQP4zhVUQ-I`
Scope: `B_VPNL_WRITER_BOUND_SCOPE.md` r0.2 + Step-2 carries §8a (`f2798c30e`; Langston Step 1 PROCEED `1586431558351458328`, Review = Approved). This document is scope **r0.3**'s Step-2 fold: the carries C-1..C-4 and the minor item are answered in §9 below.
Authority for the staging reads: PM 2026-12-26 17:20Z — a read-only window 17:20-21:30Z for scope §8 R-1..R-6 only, dt-sql default limits, one statement at a time, error logs by `tail -c`/`zcat` one file at a time under nice/ionice, host check = cron and timer listing only. Start posted `1586434597791465554` (17:24Z); finish posted `1586436155761758210` (17:30Z, then one more R-5(i) slice 17:31-17:41Z, recorded `1586438511140147246`); a re-check of this document's own figures 17:43-17:5xZ (start `1586439322138189825`), R-1/R-3/R-6 only. dt-sql `OK — not locked` before and after; no dt-sql or psql process left; no pool or acquire-timeout alert unresolved at start (whole-file filter of the staging alert queue, 17:24Z).
Status: **r0.2 — for Langston** (r0.1 `027897b4e` plus the object-round folds and the C-3 read). Read at `origin/migration/aws-supabase` @ `b18896e6a`; `git diff --stat 135586c2e b18896e6a` over every cited code file, both maps and `drizzle/` shows only an unrelated rollback file, so every scope `path:line` holds.
Epoch class (KD-207 per-item rule, `workflow-02` line 13): **outcome-neutral.** Row 115 does not carry the KD-207 text itself; stated anyway. The batch changes what the replay writer stores beside each research row (a validity mark) and how the ablation summary reads the table. No trading decision, calibration stream or epoch-keyed cell reads `exit_strategy_alternates` (census: the aggregator is its only reader and no entry point touches it, §11). So no clock moves and no `calibration_epoch_boundaries` row is owed.
Method: the edge-finding method does not apply (scope header, KD-184/KD-216). The one number this plan proposes (§7 P2, the spike multiple) sets a validity MARK on a research column; it gates no trade, ranking or sizing. Stated so Langston can rule it otherwise.

---

## 0. PREVIOUSLY STATED vs NOW (the 09-12 snapshot, re-measured 2026-12-26)

| quantity | PREVIOUSLY (09-12, `3e2ca6f6b`) | NOW (2026-12-26 17:2xZ, R-1) | REASON |
|---|---|---|---|
| rows in the table | 173,952 | **444,732** (crypto 162,864 · xStock 281,868) | growth; nothing deletes (R-6) |
| `trade_source` = `vts` | 100% | **100%** (no `paper` row) | paper not hooked (Kyle 2026-04-29) |
| crypto rows with \|`virtual_pnl_pct`\| > 100 | 21 | **24** | growth |
| crypto rows > 20 | 1,887 | **2,995** | growth |
| crypto max | 220.98 | **251.76** (GTC, variant F) | a new row |
| xStock rows > 100 | 2 | **2** | unchanged |
| xStock rows > 20 | 8 | **10** | growth |
| xStock max | 448,211.38 | **448,211.38** (STX, variant F) | same row |
| rows with null P&L | not stated | crypto **72** (6 trades) · xStock **15,700** (1,308 trades, 5.6% of xStock trades) | new measurement; bears on OBJ-3(c) |

⚠️ Each NOW figure is one point-in-time read of a growing table (rule 13: a snapshot, not decision-grade). The batch's decisions rest on the taxonomy (§3), which classifies rows by mechanism, not on these totals.

## 1. The reads (object, population, ref)

All database reads: `dt-sql --csv` as `dt_reader`, default 60 s limit; one statement each; the table `public.exit_strategy_alternates` (columns per `docs/database-map/tbls/public.exit_strategy_alternates.md`; note `parent_open_trade_id` is NOT live yet — it arrives with row 114, Step 5, undeployed).

| read | object | result |
|---|---|---|
| R-1 | whole table, per class × source and class × variant | §0 above, and the per-variant table in §2 |
| R-2 | every trade owning a row with \|pnl\| > 100 (9 trades), all 12 rows of three of them, entry price derived from that trade's variant-A row (`exit / (1 + pnl/100)`, exact for a buy) | §3 |
| R-3 | 1-minute bars behind R-2's rows and behind the 18 ambiguous rows since 2026-11-01 | §3; ⚠️ **retention limits it:** xStock bars start 2026-11-02 and crypto 2026-11-01 in the database (positive control: `STX/USD` 2026-11-02 → 2026-12-24, `BTC/USD` 168 bars in the Dec 9 10:00Z hour); everything older is not in the database, so R-3 reaches only Nov-Dec rows |
| R-4 | split of rows > 20 / > 100 by realized copy vs replayed | §3 |
| R-5(i) | VTS closes vs replayed trades (§4) | §4 |
| R-5(ii) | all 31 retained error logs, one at a time | §4 |
| R-6 | rows per month per class; host cron and timers | §5 |

## 2. What the column looks like per variant (R-1, whole table)

| class | variant | n | null | \|pnl\|>20 | >100 | max | median | mean | mean diff vs A | median diff vs A | rows that copy the realized outcome |
|---|---|---|---|---|---|---|---|---|---|---|---|
| crypto | A | 13,572 | 6 | 410 | 2 | 220.98 | −2.06 | −0.30 | 0 | 0 | 13,566 |
| crypto | F | 13,572 | 6 | 432 | 7 | 251.76 | −1.87 | −0.06 | +0.25 | 0 | 4,606 |
| crypto | others (B-E, G-L) | 13,572 each | 6 each | 114-389 | 1-2 | 100.26-220.98 | −1.86 to +0.34 | −0.33 to +0.18 | −0.02 to +0.48 | **0 for every variant** | 928-2,674 |
| xStock | A | 23,489 | 1,308 | 4 | 0 | 26.82 | −0.86 | −0.18 | 0 | 0 | 22,181 |
| xStock | **F** | 23,489 | 1,308 | 4 | 2 | **448,211.38** | **−0.81** | **+34.66** | **+34.84** | **0** | 7,892 |
| xStock | others | 23,489 each | 1,308-1,309 | 0-2 | 0 | 10.21-26.82 | −0.81 to +0.15 | −0.14 to −0.03 | +0.04 to +0.15 | 0 to +0.17 | 1,347-5,103 |

**Beat / tie / lose against variant A (same read, 17:43Z):** crypto F 4,646 / 8,031 / 889; the other crypto variants tie 2,644-7,855 times each. xStock F 6,516 / 13,543 / 2,122; the other xStock variants tie 3,223-13,213 times.

**Two readings this table forces, both measured:**
- **xStock variant F's mean is +34.66% while its median is −0.81%.** Two rows (§3, the STX pair) move the mean by about 35 points. This is the reversal the row was created for, live today on the xStock tab's own population.
- **The median paired difference is exactly 0 for every crypto variant** and for most xStock ones, because a variant that does not fire copies the realized exit, so many pairs TIE (crypto 19%-59% of pairs per variant, xStock 15%-61%). A median of paired differences alone is therefore uninformative here; the robust counterpart must carry the beat / tie / lose counts and summarise the non-tied pairs (§7 P5). *(This corrects the scope's OBJ-3(b) sketch "median paired diff plus beat/tie/lose counts" by ordering them: the counts are the primary robust figure, not a companion.)*

## 3. OBJ-1 — the taxonomy of every row above 20 (R-2, R-3, R-4)

**Population: every row with \|`virtual_pnl_pct`\| > 20, whole table: crypto 2,995, xStock 10. The buckets sum to both totals.**

| class | mechanism | rows | trades | since Nov 1 | variants | evidence |
|---|---|---|---|---|---|---|
| crypto | **H-3 realized copy** (`metadata.source` = `realized_truth`/`realized_inherited`) | 788 | 410 | 88 | A-L | the value is the VTS trade's GROSS price return, entry to exit, recomputed at the caller (`vts-service.ts:1159-1161`), side inferred from target > entry (`:1149`), not the replay; `realized_inherited` also covers a window whose bars run out with no level fired (`timeoutExit`) |
| crypto | **H-5, presumptive** (replayed, and the trade's own realized P&L is also > 20; a bad print inside a trade that also moved would hide here — not bar-checked) | 2,098 | 360 | 299 | B-L | the realized trade moved as much; named: GNOT (F +104.2 vs realized +94.3), AKE (F +124.7 vs +58.7), ESPORTS (all 12 variants +144-221, realized +144 and +221) |
| crypto | **replayed > 20 while realized ≤ 20** — H-2 or H-5, needs bars | 109 | 61 | 18 | B-L | the 18 since Nov 1 were checked against the archive (below): **17 rows / 8 trades archive-matched** (the replay's peak or target touch is a real archive bar high: OOB, ICNT, ARX, BLESS, PHA, SPACE, TEL, UAI), **1 row H-2** (BTC/FIDD); the 91 older rows have no bars in the database — **UNCLASSIFIED, counted, not assigned** |
| xStock | **H-3 realized copy** | 5 | 4 | 2 | A, F | as above |
| xStock | **H-6 cross-instrument entry** (C-4) | 2 | 2 | 0 | F | STX May 21 and Jun 8: entry 0.2518 and 0.1896 (Stacks, the crypto coin) against bars at 813-850 (Seagate, the xStock) |
| xStock | H-5, presumptive | 3 | 2 | 0 | F, K | realized also > 20 |

**Named rows (at least two per non-empty mechanism):**
- **H-2, single bad print — BTC/FIDD `vts_BTC_FIDD_1796827247135` variant F:** entry 46,917.68, realized +6.30, F books TRAIL_hit at 99,511.34 = peak 99,999 minus 487.66 (`metadata.atr_used_for_triggers` = 487.657, so F's multiplier is 1 on this row), i.e. **+112.10%**. BTC/USD's archive high in the Dec 9 10:00Z hour is 49,319.70; BTC/FIDD itself is not archived. The VTS trade itself closed `target_hit` at 49,873.40 at 14:40 (its booked exit; the replay's target level is 49,843.64), so BTC/FIDD really traded near 49,800-49,900 that day and 99,999 is about double the market. F's `peak` updates before its stop check (`exit-strategy-replay.ts:375`), so the print sat on either the 10:21 target-touch bar or the 10:22 exit bar — not read. **The stored exit is the trail level, not the print, as H-2 (corrected) said.**
- **H-2, second named row — GTC `vts_GTC_USD_1792430506287` variant F:** entry 0.2784, realized +24.89; F's peak 0.99 while the trade's other trailing variants peak at 0.3084, F books 0.9793 (+251.76). Bars for Oct 19 are not in the database, so this one is **INFERRED** (the in-trade comparison only), not bar-proven.
- **Archive-matched (H-5 presumptive):** the archive holds the same price the replay saw. ⚠️ **That rules out a replay-side artefact; it does not rule out a bad print recorded in both.** OOB F +29.32 (peak 0.00838 = archive high 0.00838), ICNT F +23.68 (0.338 = 0.338), ARX F +21.87 (0.22854 = 0.22854), PHA F +20.53, BLESS D/G/H ~+21 (0.02482 = 0.02482).
- **H-6:** STX ×2 above. **Already known and closed:** `#1075` (the `STX/USD` xStock series is bimodal, 157 Stacks-priced rows and 95 Seagate-priced, `RUNNING_ISSUES.md:10336-10337`) and `#1145` (CLOSED 2026-11-06). Measured here: STX xStock entries below 10 occur only in May and June; July → December every STX xStock entry is 510-1,127. **Handled by its owner already; this batch only names the two rows.**
- **H-3:** ESPORTS `…1781214207447` (variant A +220.98), ESPORTS `…1781743785711` (A +144.03).

**Mechanisms with no row:** H-1 (the formula's open ceiling: crypto min −70.68, xStock min −24.52, no exit at or below zero) and H-4 (overflow, §4).

**Where the extremes sit:** of the 9 trades above 100, **7 are variant F alone**. F keeps trailing after its target (`metadata.phase = "trailing_after_target"`, `exit-strategy-replay.ts:384-389`), so it is the only variant whose exit can run PAST the target on a spike. ⚠️ **But the other variants are not immune, only capped:** a spike that reaches the target makes them book the target at the wrong TIME, and a spike below the target can latch a break-even (B, C, E, J; E always takes the latch path because the caller passes `volatility: 0`, `vts-service.ts:1188`) or start a trail (D, G, H, I, L) from a false peak. **Measured on BTC/FIDD:** variants B-L all book `TP_target_hit` at 49,843.64 at **10:21**, F trails out at **10:22** off the 99,999 peak, while the VTS trade itself hit its target (49,873.40) at **14:40** — so B-L's P&L is right (+6.24 at the target level vs the trade's +6.30 at its booked exit) but their exit time and duration are 4h19m early. Which bar carried 99,999 is NOT READ (BTC/FIDD has no archive bars). ⇒ **the P2 mark must key on the bar that TRIGGERED the exit, for every variant, not on the trailing branch only.**

REVIEWER r1: claim-only · "F alone can be inflated by a bad bar; a non-firing or A row copies the realized outcome" — what else is consistent · hits: (a) other variants can hit target early or trail off a false peak, (b) the copied P&L is a GROSS price return with side inferred from target > entry (`vts-service.ts:1149,1159-1161`), (c) no-replay-bar ⇒ all 12 null incl. A, (d) same-ms trade_id collision keeps the first row · re-derived y: (a) on BTC/FIDD's 12 rows (B-L at 10:21 vs the real 14:40), (c) at `exit-strategy-replay.ts:131-134`, (b) and (d) at the cited lines · changed: P2 keys on the triggering bar for every variant; §4/P4 cite the null path; (d) recorded in §11.
REVIEWER r2: object `027897b4e` · citations, other consistent states, arithmetic · hits: two log-line cites off by one (`:392`, `:397`); "most pairs tie" overstated; archive match does not exclude a print in both; B/C/E/J omitted from the latch list; P2 anchors are not P2's own distance; the 12-row census cannot see a baseline overflow (zero rows); two warn lines uncounted; test count 17 not 20 · re-derived y (all at `027897b4e`: lines 390-399, `vts-service.ts:1196-1204`, 17 `it(`, `allowBe`) · changed: each corrected in place; O-4 added.
REVIEWER record: 2 rounds; the last is an object round at a pushed ref.

## 4. H-4 overflow and the VTS-side denominator (R-5)

**(ii) The log leg (C-1 answered as a measurement).** The rotated error logs `error__2026-11-27` → `error__2026-12-25` (29 compressed days) plus today's two plain files (31 files; the folder also holds a July pre-rotation archive, not read), each read once (`zcat` for the 29 `.gz`, `tail -c <size>` for the two plain files) under `nice -n 19 ionice -c3`, counting lines carrying `[B73][exit-replay]`:
- **positive control — `no OHLC bars` (`console.warn`, `exit-strategy-replay-service.ts:352`): 25 lines** ⇒ a `console.warn` line from this module DOES land in the error log, and the instrument reads it.
- **`persist failed` (`console.error`, `:397`): 0. `numeric field overflow`: 0.**
- Reach: 30 of the table's 240 days (12.5%). The success line `TP_variants` is `console.log` (`:392`) and so lands in the out log, which PM's rule keeps unread; it was not used.

**(i) The VTS side.** Correction to my own earlier reading: the VTS open row is KEPT at close, marked `closed = true` (`vts_open_trades`: crypto 208,811 closed rows since 2026-05-10, xStock 97,085 since 2026-05-12). The table's `trade_id` is not the open id (it is rebuilt from symbol + close time, `exit-strategy-replay-service.ts:45-52`), so the join is symbol + close time within ±5 s.
- **Table side, whole table: every trade has exactly 12 rows** (crypto 13,572 trades, xStock 23,489, no other count). **No partial set exists.** ⚠️ This does not exclude an overflow: `baseline_pnl_pct` is the same on all 12 rows, so a baseline overflow would leave ZERO rows, not a partial set — that case lives in the residue below.
- **Join, Dec 15 01:00Z → Dec 16 23:00Z closes:** positive control — xStock taker closes **175 of 176** found in the table. Residue not found: crypto maker 11 of 46, xStock maker 48 of 163, xStock taker 1 of 176, xStock maker-taker twins 15 of 97; shadow-lane rows (context key `shadow`) mostly absent (crypto 109 of 113, xStock 226 of 339).
- **What the residue can be:** a never-filled maker (written to the closed JSON store only, never through the replay, `vts-service.ts:673-684`), a shadow-lane close, a skip (no stop `:330`, replay config disabled or unreadable `:334-336` — **a silent return with no log line**, no ATR `:338`, no bars `:351`), a throw outside the persist `try` (config load, crypto bar fetch) logged as `[B73][exit-replay] failed:` or `import failed:` (`console.warn`, `vts-service.ts:1199-1203`), or a zero-row trade. ⚠️ **R-5(ii) counted neither of those two warn lines — NOT READ** (§10 O-4). And a failed xStock bar query returns no bars and prints the same `no OHLC bars` line as a genuine empty window (its own error carries `[B73-REPLAY][XSTOCK]`), so the positive control shows the stream is readable, not which cause produced each line. The database alone does not separate these; the never-filled marker lives in the JSON store. **UNPROVEN: that no zero-row trade exists.** **Arithmetic bound:** a baseline overflow needs a realized \|P&L\| of 10^6 % or more (a close at 10,000× entry); the table's largest realized value is 220.98% and the log shows 0 failures in 30 days.
- **Verdict on H-4: not observed; not excluded; the writer change in §7 P3 removes the mechanism regardless**, so the batch does not need the remaining denominator to proceed.

## 5. Deletion and growth (R-6)

- Oldest rows still present: **2026-05-01 12:03:49Z** (crypto) and **2026-05-14** (xStock, its first replay) — the day after the one-time wipe (`2026-04-30-b67-b73-ablation-fixes.sql:41`). Every month since has rows (crypto 11,208-41,112 per month; xStock 10,668-67,236). **No deleter acts on this table.**
- Host: `/etc/cron.d` holds `b-entry-gate-r6-freeze`, `certbot`, `e2scrub_all`, `sysstat`; root's crontab runs `b67:replay-ablation` (04:00; works on `regime_factor_alternates`, `server/scripts/replay-ablation.ts:4`, and never names this table), the B70/B74 partition jobs, B75 retention and cold rotation, archival health, rawcap, disk tiering and the bar-availability verdict; 36 systemd timers, none naming this table. `git grep exit_strategy_alternates` over `server/scripts`, `scripts` and `*.sh` finds only the read-only collision audit (`scripts/b79-0f-collision-audit.sql:81`; its UPDATE at `:122` is commented out).

## 6. Architecture reads (source 3 and 4)

- **System Impact Map `## B73 — Exit-Strategy Ablation Framework` (`:2310-2332`)**, `:809` (ATR carve-out), `:1569` (caller line, stale: cites `vts-service.ts:967`; the call is at `:1169`, the import at `:1148`). Upstream: one feeder (the VTS close). Downstream: one aggregator, two routes, one shared page section mounted twice. Shared state: none in memory; the table only. Background: none — event-driven, fire-and-forget. Blast radius of the planned change: the 12 rows per VTS close and the two ablation endpoints; nothing in the trading pipeline reads the table (census, below).
- **System Manual `### B73 exit-strategy ablation — asset-class OHLC source dispatch` (`:12918`)** and `:12678` (Variant K).
- **Silent on: a validity range for the column, what the score does with outliers, the `numeric(10,4)` ceiling, the silent config-disabled return (`:334-336`), and the replay's blindness to the trading lane it came from (shadow rows mostly not replayed, §4).** Flagged as governance gaps; the first four are written at Step 10. The shadow-lane observation is a description of current behaviour, not a finding: I have not read the shadow lane's intent and make no claim about whether it should be replayed.
- **System Manual vs scope:** no contradiction found.

## 7. THE PLAN — each item names the finding it falls out of

- **P1 — a validity mark on every row** (→ OBJ-2; Langston item 6). Add `metadata.validity` to each row the writer stores: `ok` or a reason code. **Countable, never only a log line.** Reason codes are exactly the mechanisms found: `peak_isolated_spike` (P2), `exceeds_column_range` (P3), `non_positive_price` (H-1 guard, P3), `incomplete_bar_window` (P4). H-3 rows keep their existing `metadata.source`; H-5 rows are `ok`. ⇒ falls out of §3.
- **P2 — the H-2 mark on the trailing branch** (→ §3 BTC/FIDD, GTC; "7 of 9 are F alone"). When the bar that TRIGGERED a variant's exit — the target touch, the break-even latch, the trail activation, or the trailing peak — is a single bar whose high (buy) or low (sell) lies more than **M × the ATR in use** beyond BOTH its own open/close range AND the neighbouring bars' ranges, the row is stored with its computed exit unchanged and `validity = peak_isolated_spike`, plus `metadata.spike_atr_multiple` (the measured distance in ATRs). **Never clamped.** **OPEN for Langston: M.** Measured anchors: BTC/FIDD ≈ 103 ATRs ((99,999 − 49,843.64) / 487.66), GTC ≈ 64 ATRs ((0.99 − 0.3084) / 0.0107, the ATR derived from F's own trail distance 0.99 − 0.9793, assuming multiplier 1 as on BTC/FIDD); the bar-proven H-5 rows (OOB, ICNT, ARX, PHA, BLESS) set their peaks on bars that match the archive and are gradual. ⚠️ **These two anchors are distances from the target (BTC/FIDD) and from the other variants' peak (GTC), NOT the distance P2 defines** (beyond the bar's own body and its neighbours' ranges) — the bars that would give that distance do not survive for either row, so the P2-defined value is unmeasured on any real bad print. I propose **M = 10** and say plainly what it rests on: two bad-print anchors and five real-move controls, not a distribution — no bar set survives for the older 91 rows, so a distribution cannot be built from stored data. Because P2 MARKS and never refuses, a wrong M mislabels rows; it loses none.
- **P3 — the writer can no longer drop siblings, and cannot store a degenerate price silently** (→ H-4 §4, H-1 §3). Before any insert: a value whose absolute size cannot fit `numeric(10,4)` (≥ 10^6) is stored as NULL with `validity = exceeds_column_range` and the raw value in metadata; the same for `baseline_pnl_pct` (stored NULL, `metadata.baseline_refusal`), so all 12 rows land. A non-positive entry or exit price refuses that variant with `non_positive_price`. ⇒ the per-row `db.execute` loop (`:306-322`) stays, but nothing reaching it can raise the overflow.
- **P4 — OBJ-5, `#1251`: refuse on an incomplete window** (→ `#1251` arm 1). **Definition, chosen so illiquid coins are not refused for normal silence:** Kraken's 1-minute series omits minutes with no trades, so an interior gap is NOT missing data. The replay runs AT the VTS close (`vts-service.ts:1146-1169`), so the window's real end is the close, not entry + 7 days. "Incomplete" = the last bar in the replay window is earlier than the VTS trade's realized exit minus one bar interval (the replay cannot have observed the path the realized trade lived through). **Today's version of the extreme case already exists:** pre-entry bars but none from entry onward ⇒ all 12 variants, A included, are stored `INSUFFICIENT_DATA` with NULL P&L (`exit-strategy-replay.ts:131-134`); that is consistent with the 1,308 all-null xStock trades in §0 — **which cause produced them is NOT READ.** Then all 11 replayed variants store `validity = incomplete_bar_window` with NULL P&L; variant A still copies the realized truth. The ATR fallback is not touched (Langston condition; the `<2` pre-entry-bar case keeps the live ATR, recorded on `#1251` at Step 10). `no OHLC bars` (the empty case) keeps today's skip.
- **P5 — the reader** (→ §2 readings, C-2, C-3, OBJ-3):
  - (a) median beside each mean; the count per variant of rows by `validity` reason.
  - (b) the robust counterpart, ordered per §2: **beat / tie / lose counts against variant A per variant, and the median of the NON-tied paired differences**; the mean-based score stays, labelled "mean-based" in the response and on the page. The scope's citation rule stands: no exit-policy decision may rest on the mean-based score alone.
  - (c) one population: the trade count behind the sufficiency gate gets the same `virtual_pnl_pct IS NOT NULL` filter as the means (`:132` vs `:160-161`; measured gap today: xStock 1,308 trades counted with no P&L). **C-2:** the exit-reason breakdown (`:142-143`) gets the same filter, so every number in a response describes one population; the excluded rows are reported separately by reason (P5a), not silently dropped.
  - (d) **C-3:** readiness reads `b73_min_n_total` and `b73_min_n_per_regime` at `getModuleConstants('exit_strategy_replay', {exchange:'*',assetClass:'*',strategy:'*',regime:'*'})` (`:173-176`); a throw (empty `catch`, `:179`) OR a non-numeric value (`:177-178`) makes the response say readiness is UNKNOWN with the reason, never 200/50. **Live read (17:47Z, PM-cleared):** both keys exist at exactly that coordinate (`*`/`*`/`*`/`*`), `b73_min_n_total` = 200 and `b73_min_n_per_regime` = 50, stored as jsonb numbers since 2026-05-01 by `b73-exit-ablation`. ⚠️ **They EQUAL the code's fallback values, so today a failed read and a good read produce the same output and nobody could tell** — which is why (d) matters even though nothing is broken now. No seed migration is needed.
  - (e) Rows marked by P2-P4 are excluded from the means, medians and scores and counted in (a); rows written before this batch carry no `validity` key and are treated as `ok` — **the historical H-2 and H-6 rows named in §3 therefore stay in the mean**, and the robust counterpart (b) is what is immune to them. Nothing is rewritten (scope "Not in this batch").
- **P6 — the shared page section** (→ OBJ-3 pages). `ExitStrategyAblationSection` (`analytics.tsx:2640`; mounted at `analytics.tsx:3910` and `xstocks-tab.tsx:342`) shows the median, the beat/tie/lose counts and the excluded count, and labels the score mean-based. **Render test covers both prop shapes (minor item): no `endpointBase` (Analytics) and `/api/xstocks/…` (xStocks tab).** Missing values render as N/A, never 0 (`#938`, history run in §11).
- **P7 — governance and citers** (→ OBJ-4, §6 gaps). Step 10: the System Impact Map B73 section (validity mark, `:1569` caller line), the System Manual B73 section (the contract, the ceiling, the silent config return), `#1251` amendment (body edited per scope §6), `RR_BASELINE_RECOVERED_EVIDENCE_r1.md` re-pointed; every governance hit for the table/column names `trade_source` or is marked historical.
- **UNAUDITED:** none — every item above cites its finding.

## 8. Tests (PROOF lines from the scope, made concrete)

- Writer (`server/tests/unit/b73-exit-strategy-replay.test.ts` is the existing home, 17 cases): one case per mechanism — P2 fed the BTC/FIDD shape (spike 103 ATRs → marked, exit = trailLevel unchanged) and an H-5 gradual-run control (not marked); P3 an overflow variant and an overflow baseline (12 rows land, reasons set); P3 a zero exit (refused); P4 a window ending before the realized exit (11 refused, A kept) and an interior gap with a complete end (not refused). Each mutation-proved by deleting the guard line.
- Aggregator: one extreme baseline moves the mean score and not the beat/tie/lose counts; an all-null trade is excluded from the gate count; the reason breakdown counts only the filtered population; constants missing → readiness UNKNOWN; constants non-numeric → UNKNOWN. Mutation-proved.
- **Today's page was NOT read at Step 2, by choice:** the section is a pure renderer of one endpoint, and its query was read in code (aggregator `:120-165`). Opening the xStocks tab also fires its other panels' database queries (filter diagnostics, factor calibration), which PM's read clearance for today did not cover. The crypto section is never opened (`#1037`). The Step 7 page reading has a BEFORE baseline to compare against: the §2 per-variant table (mean, median, beat/tie/lose, read 17:43Z), which is exactly what the page will show after the change.
- Endpoints on staging (Step 7, `dt-api`, read-only) match a `dt-sql` read of the same window; xStocks tab in Claude-in-Chrome (VTS view); **the crypto section is never opened on staging** (`#1037` amendment 4 is a standing prohibition until row 119 ships — binding, scope §8a).

## 9. The Step-2 carries — where each is answered

| carry | answered at |
|---|---|
| C-1 control stream | §4 (ii): `no OHLC bars` positive control, 25 lines; file of each line measured |
| C-2 exit-reason query | §7 P5(c) |
| C-3 constants coordinate, both arms | §7 P5(d), with the live read (keys present, values equal the fallbacks) |
| C-4 H-6 degenerate entry | §3: named (STX ×2), known `#1075`/`#1145`, handled by its owner; no writer bound |
| minor: render test both props | §7 P6, §8 |
| `#1037` binding | §8 |

## 10. OWED (with what each waits for)

- **O-1** — DONE: the C-3 read ran 17:47Z under PM's yes (`1586440222147748093`); result in §7 P5(d).
- **O-2** — the 91 pre-November ambiguous rows stay UNCLASSIFIED: no bars survive in the database. Not owed by this batch unless Langston rules otherwise (the plan does not depend on them; P5(b) is immune to them).
- **O-4** — the error-log count of `[B73][exit-replay] failed:` and `import failed:` (`vts-service.ts:1199-1203`) over the same 31 files. PM closed my staging reads for today after the C-3 read; this is the one log read I would ask for if Langston wants the residue split. The plan does not depend on it (P3 removes the overflow mechanism either way).
- **O-3** — DEPLOY_WINDOWS: verification reads endpoints over the aggregator's own rolling windows and a unit-test suite; it does not read an observation window on staging, so **no `open` row is filed. Stated for Langston to overrule.**

## 11. AUDIT AIDS RUN

Tree: `git rev-parse HEAD` = `b18896e6a` (equals `origin/migration/aws-supabase`); `git status --porcelain` shows only `?? .claude/launch.json` (untracked, not code).
- `node scripts/crew-tooling/code-refs.mjs persistExits --file server/services/exit-strategy-replay-service.ts` — declaration `:276`; uses `:388` (the call in `replayAndPersist`) and `server/tests/unit/b-trade-record-joinability-obj1.test.ts:20,59,70,80` (row 114's test; P3 must keep it green). All followed.
- `node scripts/crew-tooling/code-refs.mjs replayAndPersist --file server/services/exit-strategy-replay-service.ts` — declaration `:329`; one caller `vts-service.ts:1148` (the dynamic-import destructure; the call is `:1169`). Followed.
- `node scripts/crew-tooling/code-refs.mjs replayAllVariants --file server/services/exit-strategy-replay.ts` — declaration `:130`; `exit-strategy-replay-service.ts:30` (import), `:385` (call); 19 uses in `b73-exit-strategy-replay.test.ts`. Followed (the test file is P2-P4's home).
- `node scripts/crew-tooling/code-refs.mjs computeExitStrategyAblation --file server/services/exit-strategy-ablation-aggregator.ts` — declaration `:97`; `routes.ts:7919`, `routes.ts:8987`. Followed (the two routes).
- `node scripts/crew-tooling/code-refs.mjs ExitStrategyAblationSection --file client/src/pages/analytics.tsx` — declaration `:2640`; `analytics.tsx:3910`; `xstocks-tab.tsx:46` (import), `:342`. Followed.
- Code search's printed "unresolved surfaces", quoted: raw SQL strings; string-keyed access; dynamic `import()` with a computed path; JavaScript, shell, Python and systemd files; TypeScript outside both tsconfig includes (`scripts/` the largest).
- `node scripts/crew-tooling/census.mjs --table exit_strategy_alternates` — header `CENSUS exit_strategy_alternates at b18896e6a (working tree)`; no `pgTable` declaration; 15 raw-SQL lines: the INSERT `exit-strategy-replay-service.ts:308`, the aggregator's three FROMs `:130,:143,:161`, the audit script `:81` and its commented UPDATE `:122`; the rest are comments. Entry points touching the target: 0. **Object confirmed from its WRITE SITE** (`:308`), so the hit is the object. "Cannot see", quoted: type-aware uses; string-keyed access; shell/Python/systemd as importers; computed `import()`; routes reached by HTTP string; systemd units and cron on a host but not in this repo (answered by R-6); entry points not using the listed scheduler forms. ⚠️ Census does not read `scripts/` as TypeScript (stated by me, not printed).
- **Census per changed component** (Step 2, PM step check `1586441590644416513`), `node scripts/crew-tooling/census.mjs --symbol <s> --file <f>`, headers quoted as printed:
  - `CENSUS persistExits at b1312887c (working tree)`: 5 uses in 2 files. Reached from `server/index.ts:995` → `vts-runner.ts:42` → `vts-service.ts:1148` (dynamic import). The joinability test is not reached (it is a test). 0 entry points touch it.
  - `CENSUS replayAndPersist at b1312887c (working tree)`: 1 use, the same single path through `vts-service.ts:1148`; 0 entry points. **Exactly one producer of the table's rows** — the VTS close; the open-row census in §4 and this agree.
  - `CENSUS replayAllVariants at b1312887c (working tree)`: 21 uses in 3 files — the service (`:34` import), the module itself, and the B73 test (not reached; a test). 0 entry points.
  - `CENSUS computeExitStrategyAblation at b1312887c (working tree)`: 2 uses — `server/routes.ts`, reached from `server/index.ts:8` and dynamically imported at `routes.ts:7919`; 0 entry points. **Exactly one reader of the table.**
  - `CENSUS ExitStrategyAblationSection at b1312887c + uncommitted changes (working tree)`: 3 uses in 2 files — `analytics.tsx` and `xstocks-tab.tsx`, both "NOT REACHED" because the census start file is `server/index.ts` and the client has no start file in it (stated by me: a client component cannot be reached from the server graph, so this is the instrument's shape, not dead code). The "uncommitted changes" marker is this document, which was being edited during the run; no code was uncommitted.
  - Each run's "cannot see" lines are the same as the `--table` run quoted above, minus the raw-SQL leg.
- `history.mjs` — run at Step 1 on both replay files (scope §1: 4 and 9 commits); not re-run, the files are unchanged since (`git diff --stat` above). Run at Step 2 on the other three files the plan changes (`--ref origin/migration/aws-supabase`, at `b1312887cb58`):
  - `server/services/exit-strategy-ablation-aggregator.ts`: 4 commits — B73 `a4bd0e6c5`, B79.0i.b `b9a1cdd4e`, and two unattributed F-NOW commits, `f131e0272` (calibration_state tag plumbing) and `e87bfbce1` (*"opt-in pre-cal exclusion (Kyle 2026-06-01 keep-panel-live)"*). **Followed:** the `calibrationClause` is a Kyle-decided opt-in filter; P5 keeps it and applies it to every query in the response, including the reason breakdown. Ledger rows: `#959` (`RUNNING_ISSUES.md:1382`, xStock exit trigger and fill read different prices) — **followed, cross-reference only**: variant A copies the VTS booked exit, so xStock A rows carry #959's trigger/fill gap; this batch does not touch it. `DELETED_COMPONENTS_LOG.md:1974` (the `calibration_state` columns on two OTHER tables; this table's column stays) — not relevant.
  - `client/src/pages/analytics.tsx`: 52 commits, 27 attributed to 20 batches; the ablation section's own are B73 `a4bd0e6c5`, B73.2 `a98ce7ff4`, B79.0i.b `b9a1cdd4e` (the `endpointBase` prop). Five ledger rows; `#1037` (`:9256`) is the standing staging prohibition already bound in §8; `#402`, `#1029`, `#1030`, `#1042` are about other panels — not relevant.
  - `client/src/components/machine-learning/xstocks-tab.tsx`: 20 commits, 13 batches, mounting since B79.0i.a. Ledger row `#938` (`:6344`, *the xStock tab renders N/A gates as 0*) — **followed and FOLDED into P6:** a missing median or an empty beat/tie/lose count renders as N/A, never 0.
  - Printed "not covered", quoted: batch ids only in commit bodies; issues citing the component by prose name; history before the path's first commit; phase-scoped sub-batch ids; basename matching; multi-hop renames.
- **The eight blind-spot lines:**
  1. two value lists agreeing — the `validity` reason codes (P1) vs any reader's list: compared by hand at Step 3 (aggregator and page section are the only readers).
  2. literal copies of a list — the variant list `A`-`L` (`exit-strategy-replay.ts:43`) is not changed; N/A.
  3. properties and fields — `metadata.validity` is a new JSON key; readers found by `git grep "metadata->>"` over the aggregator at Step 3; the table has no other reader (census).
  4. sibling producers of one label or panel — one producer (`persistExits`), one panel component mounted twice; both mounts listed above.
  5. what a site MEANS — the aggregator's trade count is counted BEFORE the null filter (`:160-161`) while the means are AFTER it (`:132`): exactly P5(c).
  6. error paths — the silent config return (`:334-336`), the empty `catch` (aggregator `:179`) and the per-row insert failure (`:397`): P5(d), P3; the config return is named in §6. Also: the insert is `ON CONFLICT (trade_id, variant_id) DO NOTHING` (`:320`) and `trade_id` is symbol + exit time, so two closes of one symbol in the same millisecond would keep only the first — not measured, no row seen; recorded, not planned.
  7. a library's own behaviour — Postgres `numeric(10,4)` rejects ≥ 10^6 (three sources, scope H-4); Kraken's 1-minute series omits no-trade minutes (P4's definition) — **NOT RE-READ against the venue's documentation; stated from the archive (interior gaps visible in R-3 counts, e.g. ARX 1,185 bars and PHA 634 bars in 7-day windows wholly inside retention; UAI's 217 is NOT an example, its window starts before the archive does).**
  8. files outside the TypeScript programs — `scripts/b79-0f-collision-audit.sql` (read, writes nothing); host cron (R-6).

## 12. Plain-language summary

The audit read the whole record of what the twelve alternative exit rules would have earned. Almost all the extreme numbers are real: trades where the coin really did jump, or rows that simply copy what the VTS trade itself made. The impossible ones come from two places: one exit rule that keeps chasing the price after its target, which lets a single bad price print set its exit (a Bitcoin pair printing 99,999 when Bitcoin was near 49,000), and an old, already-fixed mix-up where a crypto coin's price was used for an xStock with the same ticker (two rows, May and June). No row has hit the column's size limit.

The plan: label every stored result as good or as one of four named problems, never rewriting the number; make sure one oversized value can never wipe out a trade's other results; refuse a result whose price history ran out early; and change the summary so it shows the middle value and how often each rule beat, tied or lost, beside the average. The average for one xStock rule is +34.7% today purely because of the two mixed-up rows, while its middle value is −0.8%, which is the clearest example of why.
