# R-OPENING-RANGE-DEJABREW-EDGE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN (r4)

**r4 (2026-12-13)** carries Langston's r3 ruling `1581695175493689455` (PROCEED to the P1 freeze, with an amendment that lands before it), folded into work in hand (the two Part 2 rung-2 rows and P6), no new plan row. **D-1:** the bin-count coverage rule is struck. It gated a quantity defined in bps by counting 10 s bins, and so ranked the xStock perps out of order: PF_TSLAXUSD was filled at a 0.76 bps residual while PF_GOOGLXUSD (0.46) and PF_AAPLXUSD (0.74) were excluded. **D-2:** the xStock perp content offset is frozen **per symbol** from the fit window (11-17→11-25): PF_AAPLXUSD −50 s · PF_GOOGLXUSD −20 s · PF_NVDAXUSD −10 s · PF_QQQXUSD −30 s · PF_SPYXUSD −30 s · PF_TSLAXUSD −20 s. Where it differs from the class −10 s it does better on the test window (5 of 5), and every symbol lands within 0.49 bps of its own test minimum, so **all 371 xStock perp longs stay in rung 2; 0 are uncovered by the timing rule** (0.11). The class −10 s for all six becomes a sensitivity arm, shown and never pooled. The residual gate is restated in bps (1.0 bps = 0.20 × H) and binds nothing today. The other three classes are unchanged. **The P1 freeze entry is section F.**

**r3 (2026-12-13)** answers Langston's r2 ruling `1581691366151422056` (PROCEED to P1 with conditions C-1, C-2, C-3), all folded into work in hand, no new plan row. **C-1:** the timing scan is widened (−300…+170 s crypto and perps, +600…+1190 s xStock spot) over every traded symbol (18) and every calendar date 11-17→12-02 (16); every pooled and per-symbol minimum is now interior (A-5.3). PF_SPYXUSD's minimum is interior but flat, and its test argmin is 5 bins from the frozen class offset, so under the residual rule its trades are **uncovered**; so are PF_AAPLXUSD and PF_GOOGLXUSD: **168 of 371 xStock perp longs (45.3%)**, PF_SPYXUSD alone 62 (16.7%) (0.9). The resolution mismatch is fixed: every offset in Part 2 is quoted at 10 s. **C-2:** A-5.2's 7.7% sentence is rewritten. **C-3:** 11-22, 11-23, 11-29, 11-30 were dropped by a date-list error, not a choice; they are restored and the frozen offsets re-confirm (A-5.3). KD-238 cited by full path.

**r2 (2026-12-13)** answers Langston's r1 review `1581682938515423366` (F-1 … F-5) and conditions `1581683572467572808`. F-1 and F-2 are folded into A-5, Part 2 and P5; F-3 reorders P11 → P8 → P10 (IDs kept); F-4 cites 19a by full path; F-5 rewrites A-8. Langston accepted the §4 disclosure (A-2) on two conditions, both carried: it appears verbatim in the P1 freeze and in the read-out, and every timing offset is fitted on discovery dates only.

change-class: non_architecture · SPRINT row 19c · MASTER_PLAN Infra item 5a · owner CC-INFRA · research only, no code path changes, no deploy
Scope: `R_OPENING_RANGE_DEJABREW_EDGE_SCOPE.md` r2 (Langston PROCEED `1581656058449887272` at `c41541ed4`; F1–F4 folded `51a2124e5`).
Decisions: KD-237, KD-238, KD-236, KD-234, KD-216, KD-176/177, KD-184/209. Method: `EDGE_FINDING_METHOD.md` rev 4 (`5d11caf57`), plan records per `STUDY_FRAMEWORK.md`. **The `edge-finding-method` skill was loaded for this step.**
**Every repo citation is at `origin/migration/aws-supabase` = `e2df7a291` unless it names another ref** (A-5's write-path citations name the deployed sha they were read at). Every staging read went through `dt-sql` (`dt_reader`, KD-96) on 2026-12-13; raw receipts (each `.sql` with its unedited `.csv`) are in `R_OPENING_RANGE_DEJABREW_EDGE/step2_reads_20261213/` with a README.

---

## 0. PREVIOUSLY STATED → NOW (top, per §9.2)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 0.1 | Executable bid/ask (rung 2) exists only from **2026-11-13**; scope §6: crypto perp variant B "has no spread measurement on any date"; qd_probe "cannot bound the April–October gap" | **Hot** ticker partitions start 11-01 (crypto spot, ETH from 11-04; xStock perp) and 11-13 (xStock spot; crypto perp). The **warm archive** holds verified ticker objects back to **04-01** (crypto perp from 08-18). Every crypto perp long (first 08-19) falls inside archived or hot ticker data | `partitions.csv`, `warm_archive.csv`. I read the first hot partition and took it for the start of the data. `MISTAKE: wrong-object [R-OPENING-RANGE-DEJABREW-EDGE] — the first hot partition is not the first captured quote; the B75 warm archive holds ticker history from 04-01` |
| 0.2 | (no completeness caveat on archived ticker data) | Archived ticker copies **April–August and half of September are `unverified-legacy`** (may be missing rows inside a day, `#1195`); proven `source-count-matched` copies start mid-September (xStock spot 14 of 30 September objects, crypto perp 14 of 30) and cover October–November | `warm_completeness.csv`; `server/scripts/b75-rehydrate.ts` header (B-B75-EXPORT-COMPLETENESS) |
| 0.3 | TSLA/USD variant B net **+0.020%** per trade | Long-only: **+0.097%** (n 65, 38 of 65 net wins). +0.020% was the both-sides figure | `long_only_recut.txt` from `scripts/analysis/r19c_bt1_wide_long_only_recut.py` (`14e781cac`) |
| 0.4 | Scope §4: expected holdout trades TSLA perp 0.80 a morning (~5); pooled xStock perp 4.66 a morning (~28) | Those were both-sides rates (717 / 154 mornings). Long-only through 12-02: TSLA perp 62 / 153 mornings = **0.41 (~2.4 over 6 holdout mornings)**; pooled xStock perp 371 / 153 = **2.42 (~15)** | same re-cut; the population is long-only (KD-237) |
| 0.5 | Scope §4/F1: each holdout morning is graded certified / pending / revised | **Dec 2, 3, 4: certification UNREADABLE** — the revision-ledger partitions are past the 8-day hot window, so `winner_missing` is 90 of 90 bars for every symbol. That is unreadable, not failed. **Dec 7–11: certified, 90 of 90 bars for all 8 symbols**; late revisions on Dec 8 and Dec 11 re-applied the same payload (`late_changed` 0 everywhere) | `elig.csv`, `late.csv`; retention 8 days at `server/scripts/b75-retention-sweep.ts:201` and `data_lifecycle` (`partitions.csv`) |
| 0.6 | Neither 19a `RESULTS.md` nor scope r2 accounts for feed delay | The xStock **spot** feed reaches us **~15–16 minutes after the bar label** (all 3,600 Dec 7–11 bars over 15 min; per-day p50 960.7–964.6 s). Folded in as an availability-aware variant (P5). Already a known fact: `B_XSTOCK_FEED_SANITY_SCOPE.md:430`; not a new finding | `lag.csv`, `arr.csv`, `align.csv`, `perp.csv`, `align8.csv` |
| 0.7 | r1 (0.6, A-5): "Perps and crypto are unaffected" | **Withdrawn — an asserted absence.** On the crypto spot, crypto perp and xStock perp bar tables, `arrived_at` and `captured_at` are **write-time stamps**, not first-availability: crypto spot is re-stamped on every live update of the current minute; perps are written once per process and **all re-stamped at every restart**. So for the 12-01→12-03 population there is **no first-availability instrument** for those three classes (reading (ii)). Perp bars are **not** hours late: the large `arrived_at` lags are restart re-stamping — 99.9% of crypto perp bars and 100% of xStock perp bars carry an `arrived_at` > 10 min after their label, clustered on the deploy minutes. What *can* be measured is **content** timing: bar content matches the same-minute ticker for crypto spot (0 s) and the perps (−10 s, one bin) | A-5; `restamp.csv`, `offset.csv`, `offset10s.csv`; write path read at the deployed shas; #1030 |
| 0.9 | r2 Part 2: xStock perp rung-2 fills at the class offset −10 s, with only a per-symbol residual reported beside them | **[Superseded in r4 by 0.11.]** **3 of 6 xStock perps are uncovered at rung 2 under the residual rule as written** (test argmin more than one 10 s bin from −10 s): PF_AAPLXUSD −70 s (53 longs), PF_SPYXUSD −60 s (62), PF_GOOGLXUSD −40 s (53) ⇒ **168 of 371 (45.3%) uncovered**; covered: PF_NVDAXUSD −10 s (62), PF_QQQXUSD −20 s (79), PF_TSLAXUSD −20 s (62) = 203 (54.7%). Their curves are flat (PF_SPYXUSD test: 4.60 bps at −60 s, 4.70 at −120 s, 5.50 at the frozen −10 s), so the offset is not identified, which is what the rule is for | `offset_wide.csv`, `offset_wide_summary.txt`; counts `long_only_recut.txt` (THROUGH 2026-12-02) |
| 0.10 | r2 A-5 pooled content offsets (10 s): crypto spot 0 s (3.02 / 2.67 bps) · crypto perp −10 s (3.44 / 2.95) · xStock perp −10 s (7.91) / −20 s (7.22) · xStock spot 900 s (4.87) / 890 s (3.6) | **Same argmin bins, errors moved:** crypto spot 0 s (2.82 / 2.47) · crypto perp −10 s (3.06 / 2.60) · xStock perp −10 s (8.52) / −20 s (6.84) · xStock spot 900 s (5.16) / 890 s (4.09) | r2 read 3 symbols per class (including SOL, outside the trade population) and missed four dates; r3 reads all 18 traded symbols on all 16 dates (`offset_wide`) |
| 0.11 | r3 (0.9, A-5.3): **168 of 371 xStock perp longs (45.3%) uncovered at rung 2** (PF_AAPLXUSD, PF_SPYXUSD, PF_GOOGLXUSD more than one 10 s bin from the class −10 s), with a proposed sensitivity band for them | **0 of 371 uncovered by the timing rule.** The xStock perp offset is frozen per symbol from the fit window (A-5.3, r4 table). At those offsets every symbol's test error is within **0.49 bps** of its own test minimum (worst PF_SPYXUSD), under the 1.0 bps gate. The band proposal is struck. A trade can still be uncovered by the 10 s quote rule or by P4's per-object checks; those are counted separately, with the deciding quantity | Langston r3 ruling `1581695175493689455`, D-1 and D-2: the bin rule measured a bps quantity in bins. Re-derived from `offset_wide.csv` by `resid_bps.py` (receipt `resid_bps.txt`) |
| 0.8 | Part 2 r1: rung-2 fill = latest quote captured at or before the decision instant, ≤ 10 s old | **Freshness is on CONTENT age, not capture age.** xStock spot ticker content runs **900 s** behind `captured_at` (fitted 11-17→11-25, confirmed 890 s on 11-26→12-02); crypto spot 0 s; perps −10 s. r1 would have filled xStock spot trades from quotes ~15 min stale (F-1) | `offset.csv`, `offset10s.csv`, `offset_summary.txt`, `offset10s_summary.txt` |

---

# PART 1 — THE AUDIT

## A-1. Population: named, counted, tied out

**Source:** 19a wide-bar pull (KD-179, `8a30adeb4`): 18 products in 4 groups, 154 trading mornings 2026-04-27 → 2026-12-03, trade list re-cut by `scripts/analysis/r19c_bt1_wide_long_only_recut.py` (`14e781cac`, re-runnable; output `long_only_recut.txt`).
**Rules (unchanged from 19a, `Claude Comms and Packages/Scope Files/R_KRAKEN_OPENING_RANGE_BT1_WIDE/RESULTS.md` `:33`):** range = the 15 one-minute bars from the New York open; signal = first close above the range high in bars open+15 … open+59 (long only). **A** = enter at the next minute's open, exit at the close of the 10th held bar. **B** = stop at the range low, target 1R, stop checked first, expiry at the close of bar open+89. 19a `RESULTS.md:155`: no bar touched both stop and target, so stop-first never decided an outcome.

| step | trades | note |
|---|---|---|
| 19a trade list, both sides | 2,391 | |
| verified (19a certification) | 1,941 | ties to KD-179's 1,941 |
| verified longs | 999 | |
| **verified longs through 12-02 (discovery)** | **989** | Dec 3 excluded: under revision (19a `RESULTS.md:187`; Langston `1578162773186191441`) |

| group | longs | mornings | A gross % | A net % | B gross % | B net % | B net wins |
|---|---|---|---|---|---|---|---|
| crypto perp | 46 | 30 | −0.123 | −0.223 | +0.048 | −0.052 | 21/46 |
| crypto spot | 128 | 82 | +0.003 | −1.597 | −0.021 | −1.621 | 1/128 |
| xStock perp | 371 | 138 | +0.016 | −0.084 | +0.003 | −0.097 | 155/371 |
| xStock spot | 444 | 134 | +0.027 | −0.173 | +0.071 | −0.129 | 170/444 |

These are **19a's mid-marked figures (rung 1)**; net = rung 1 minus the per-class fee, not rung 3. **Control on the re-cut:** run both-sides, the script reproduces 19a `RESULTS.md` exactly (crypto perp 102 at −0.091; crypto spot 261 at −1.573; xStock perp 717 at −0.077; xStock spot 861 at −0.168). Single-line leads (each discovery-only, unadjusted, n small): PF_TSLAXUSD B gross +0.246 / net +0.146 (n 62); TSLA/USD B gross +0.297 / net +0.097 (n 65); ANT n 5.
**Independent groups:** the unit is the trading morning (scope §4); resampling is in blocks of consecutive mornings.

## A-2. The fresh-date cut and what the holdout can carry

- Discovery: every morning through **Dec 2**. Dec 3 excluded (above).
- Holdout: **Dec 4, 7, 8, 9, 10, 11** (6 mornings), frozen at the last complete morning before this dispatch (Dec 11; Dec 12–13 are a weekend).
- **Dec 4 is uncertifiable** (0.5) and is reported apart from Dec 7–11, never pooled with them.
- Expected holdout longs (0.4): ~15 pooled xStock perp, ~2.4 TSLA perp. **Six mornings cannot grade a per-instrument claim**; they can only check that a pooled sign survives. The read-out says so (OBJ-3).
- ⚠️ **STUDY_FRAMEWORK §4 deviation, disclosed now:** holdout dates were opened on 2026-12-13 **for availability and timing only** — certification (`elig`, `late`), feed lag (`lag`, `arr`), and bar-vs-ticker alignment on Dec 8 and Dec 10 (`align`, `align8`, `perp`, `open`). No strategy return, signal, or trade outcome on any holdout date has been computed. The alignment reads compare bar closes to ticker mids, which are prices; they carry no rule outcome. **The r2 content-offset fits (`offset`, `offset10s`) use discovery dates only (11-17 → 12-02); no holdout date was read for them.** *(Langston accepted this disclosure in r1; it is carried verbatim into the P1 freeze and the read-out.)*

## A-3. F1 — eligibility, certification and the re-pull

| holdout day | 8 xStock spot symbols × 90 bars (14:30–16:00Z) | late revisions |
|---|---|---|
| Dec 2, 3, 4 | `winner_missing` 90/90 each: partitions past retention ⇒ **unreadable** | — |
| Dec 7 | certified 90/90 each | none |
| Dec 8 | certified 90/90 each | SPCX at 12-09 01:04:47Z (90 late, `late_changed` 0); D, HON, LMT (not in our 8) |
| Dec 9, 10 | certified 90/90 each | one-bar late rows on symbols outside our 8 |
| Dec 11 | certified 90/90 each | ANT, GOOGL, NVDA, SPCX, SPY, TSLA 12-12 02:08–02:44Z, all `late_changed` 0 (≈150 symbols late 01:41–04:36Z, none changed) |

Applied revisions run ~1,084–1,245 per symbol-day; the last normally lands ~16:15Z the same day.
**"No certification-failure row ≠ certified" (scope F1)** is honoured: certified here means a winning revision row exists for every bar and no later revision changed its payload.
**The re-pull:** staging `/home/deploy/kd179` was deleted after the 19a pull (`Claude Comms and Packages/Scope Files/R_KRAKEN_OPENING_RANGE_BT1_WIDE/RESULTS.md` `:27`). The holdout bars must be re-pulled and the re-pull must reproduce the 19a artifacts for the discovery dates before any §5 figure: same job (`scripts/analysis/kd179/wide_bars_job.sh`, `RESULTS.md:12`), same output hash (`cb868ed8d203…`, `:17`) and the `basis.csv` checksums (117 objects, `d3b3b920…`, `:22`). **This reproduction is load-bearing (Langston F-2): every rung-1 figure in A-1 rests on it, so a mismatch stops the study (P2).** Langston re-read all three at those lines in r1, so they are no longer `NOT RE-READ`.
**Retention consequence:** the revision ledger keeps 8 days hot. Any future holdout morning must have its certification read within 8 days, or it becomes unreadable like Dec 2–4.

## A-4. Rung 2 — executable bid/ask: sources and coverage

All four ticker tables carry `bid, bid_qty, ask, ask_qty` from one shared column set (`shared/schema.ts:5266`, columns `:5277–:5280`, used `:5295/:5299/:5303/:5308`; SM:723). The same four columns, all nullable, are in the original April schema for crypto spot, xStock perp and xStock spot (`drizzle/migrations/2026-04-22-initial-schema.sql:2418`, `:3076`, `:3167`), so the archived April–August copies were written from a table that had the fields. **Whether they were filled in is not established** (see the P4 checks). They are retained 30 days hot (SM:12532; `data_lifecycle`), then archived to the B75 warm tier (SIM:2659–2667).

| table | hot (first → last) | warm objects (all `tier=warm`, `state=active`) | proven-complete warm | gaps |
|---|---|---|---|---|
| crypto perp ticker | 11-13 → 12-27 | 87, 08-18 → 11-13, 110.8 M rows (08-18 empty) | Sept (14 of 30 objects) → Nov | — |
| crypto spot ticker | 11-01 → 12-27 (ETH 11-04) | 36, 04-01 → 11-01, 54.7 M | Sept → Oct | — |
| xStock perp ticker | 11-01 → | 65, 04-01 → 11-01, 55.4 M | Sept → Oct | 05-30 |
| xStock spot ticker | 11-13 → 12-27 | 195, 04-01 → 11-13, 569.3 M | Sept (14 of 30) → Nov | 05-30, 06-14 |
| qd_probe (xStock spot, five-minute buckets) | not partitioned, 90 d hot: 09-14 → 12-12 | — | — | ANT from 11-20 |

**Not yet established for any warm object:** that the file is still present and readable (no ticker object has a cold-readback row; `tier.sql` result in §R.1), that bid and ask are non-null inside it, and that a monthly object covers every day of its month. P4 measures all three before any rung-2 figure is computed.

**Coverage of the 989 discovery longs from HOT data alone:** crypto perp 6 longs (3 mornings), crypto spot 14 (8), xStock perp 64 (20), xStock spot 177 (49, via qd_probe) = **261 of 989 (26%)**. With the warm archive, every group's whole discovery window is covered, subject to the completeness caveat (0.2).
**Hot-data quality:** xStock perp 6 perps × 42 days, ~1,177 rows a day each, 0 bad (`rung2_xperp.csv`); qd_probe 64 of 65 weekdays with ≥17 of 18 buckets for 7 symbols in the winter-hours window and 630 of 630 buckets in the summer-hours window (`qd_cov*.csv`); crypto spot (`rung2_crypto_spot.sql/.csv`, re-run with its query saved): BTC/USD 42 days from 11-01, ETH/USD and SOL/USD 39 days from 11-04, all through 12-12, 14:30–16:00Z, minimum 794 / 536 / 614 rows a day, 0 bad. Two positive controls in the same file: a literal 4-row set with 3 planted bad rows returns n 4, bad 3; PF_XBTUSD on 11-20 returns n 531, bad 0.
**Rehydration path:** `server/scripts/b75-rehydrate.ts` downloads archived JSONL.gz to a private local folder, verifies SHA-256, and **never writes app tables** (SIM:565; re-derived at `e2df7a291`: its only two database calls are SELECTs, `:153` on the manifest and `:197` on the exact-evidence ledger; every write is a local file, `:252`, `:324`, `:462`, `:517`). It prints each object's `completeness_basis` and writes a `.completeness.json` beside every file.

## A-5. Feed timing, all four classes (r2 — answers F-1 and F-2)

**Two different questions, kept apart:** (1) **availability** — when could a strategy first have known the bar? (2) **content** — what instant does the bar's (or quote's) content describe, relative to the stamp on it?

### A-5.1 xStock spot — availability is measured; content runs 15 minutes behind capture

- Bar **labels are true trade time**: the bar labelled T matches the xStock **perp** mid at offset 0 (`perp.csv`, `align8.csv`), and the open's volume spike lands on label 14:30 (`open.csv`).
- Bars **arrive ~15 minutes late**, measured on the revision ledger (the only class with a first-availability instrument): first-arrival p0/p1/p50/p99 = +15:00.1 / +15:00.3 / +15:03.9 / +15:06.1 over 720 bars on Dec 10; final visible +16:04.5 (`arr.csv`).
- The xStock spot **ticker's content** runs the same distance behind its `captured_at`. Object: \|bar open of label T − mean ticker mid over captured minute T+k\| in bps, bars 14:30–15:30Z, 3 symbols. **Fit 11-17→11-25 (6 days): argmin k = 15 min (8.42 bps; k 0 = 67.94). Test 11-26→12-02 (3 days with data: 11-27, 12-01, 12-02): argmin 14 (7.27; k 15 = 7.95).** At 10 s resolution: fit **900 s** (4.87 bps), test 890 s (3.6; 900 s = 3.9) (`offset10s_summary.txt`). Per symbol, minute-level fit → test: NVDA 15 → 14 (test at the fit offset 11.69 vs best 10.45 bps), SPY 15 → 14 (2.98 vs 2.79), TSLA 15 → 14 (9.20 vs 8.57) (`offset_summary.txt`).
- 19a scored the rules as if each bar were known at its label. A strategy on this feed would know the 15-bar range at about open+31, not open+15. **Folded in as P5.**
- Ledger: `B_XSTOCK_FEED_SANITY_SCOPE.md:430` (p50 952 s over 205,581 bars, 2026-09-01); disposition there "no work — withdrawn". Not refiled.

### A-5.2 Crypto spot, crypto perps, xStock perps — the stamps are write-time, so availability is not measurable on this population (reading (ii))

**The write path, read at the deployed sha.** Every population date (11-17 → 12-03) was served by one of five staging deploys (deploy reflog): `8f97c294e` (11-28 02:35Z), `5ecd7ee24` (11-26, again 12-02 09:00Z), `dffd30c0e` (12-02 11:44Z), `0c090c5cf` (12-02 22:15Z), `a885776ab` (12-03 07:39Z); next deploy `282dbcdeb` 12-04 00:27Z. `server/services/passive-archive/ohlc-batch-writer.ts` is the **same blob, `5dc73dcb74`, at every one of them** (and at every deploy from `ecbdf882e` through `354129d17`). Cited at `a885776ab`:

| line | what it does |
|---|---|
| `:585` | `arrivedAt: new Date()` in `bufferOhlcBar` — the only place the arrival stamp is set: **the moment our process buffers the bar** |
| `:683`, `:698`, `:711` | xStock spot takes its own arm (revision projection) and returns before the generic upsert — so A-5.1's ledger is not this path |
| `:714`–`:718` | the other three classes upsert into their table, `onConflictDoUpdate` on (symbol, interval_begin) |
| `:728` | ``capturedAt: sql`NOW()` `` — overwritten on every accepted write |
| `:729` | ``arrivedAt: sql`EXCLUDED.arrived_at` `` — the new arrival replaces the old |
| `:737` | `setWhere arrived_at IS NULL OR arrived_at <= EXCLUDED.arrived_at` — a later write always wins; an older one (an overlapping process during a deploy) does not |

So `arrived_at` is **the most recent accepted write**, not the first. What triggers a re-write differs by class:

- **Perps** — `server/services/passive-archive/kraken-futures-archiver.ts`, same blob `9b75d2175b` at `ecbdf882e`, `8f97c294e`, `a885776ab`, `354129d17`, `bf656884c`. At `a885776ab`: REST poll every 60 s (`:40`); the per-symbol high-water mark is an in-memory map created empty (`:76`); candles at or below it are skipped (`:110`, `:117`); accepted candles are buffered (`:141`) and the mark advances (`:158`). The service polls immediately at start. ⇒ **In normal running each perp bar is written once** (which is also why the newest candle's partial first poll is never corrected — #1030, `RUNNING_ISSUES.md:9135`, home B-FUTURES-BAR-FINAL); **after every restart the mark is 0, the whole returned window is re-buffered, and every bar in it is re-stamped.**
- **Crypto spot** — `server/services/passive-archive/crypto-spot-archiver.ts` (blob `d8caa789f2` at `5ecd7ee24`, `dffd30c0e`, `0c090c5cf`, `a885776ab`; `90b836e915` at `8f97c294e`, not read). At `a885776ab` it subscribes Kraken's live `ohlc` channel at interval 1 (`:330`–`:333`, `:364`–`:371`) and buffers through the same writer (`:253`). **The per-update handler between subscription and `:253` was not fully read** (`NOT RE-READ`). *(r3, C-2 — the r2 sentence here said the re-write reading "fits only 7.7%" of crypto spot bars; that was wrong-object.)* `restamp.sql` counts only bars whose `arrived_at` is more than 10 minutes after their label, so its 7.7% (23,387 of 303,624) **bounds restart and reconnect re-stamping only**. A live update that re-writes the bar within its own minute leaves `arrived_at` inside that minute and is invisible to that count either way. Reading (ii) rests on the write path (`:585`, `:728`, `:729`, `:737`), not on this count, and stands.

**The control — restamp clusters sit on the deploy minutes** (`restamp.sql/.csv`; object: `arrived_at` on the three tables; population: `interval_begin` in [12-01, 12-03); "late" = `arrived_at` − label > 10 min; 0 null `arrived_at` in all three):

| table | bars | late | largest `arrived_at` clusters (minute, bars) |
|---|---|---|---|
| crypto perp | 529,920 | 529,352 (99.9%) | 12-03 07:39 143,593 · 12-02 11:45 131,045 · 12-02 22:16 100,181 · 12-04 06:26 31,659 · 12-04 00:28 25,674 · **12-03 22:06 21,731** · 12-04 02:48 19,202 · 12-02 09:01 14,164 |
| xStock perp | 28,800 | 28,800 (100%) | 12-03 07:39 8,660 · 12-02 11:45 6,310 · 12-02 22:16 5,630 · 12-04 06:26 1,730 · 12-04 02:48 1,500 · 12-02 09:00 1,460 · **12-03 22:05 1,430** |
| crypto spot | 303,624 | 23,387 (7.7%) | 12-02 11:45 2,741 · 12-02 22:16 2,653 · 12-02 01:41 1,691 · 12-02 09:00 1,657 · 12-01 08:35 1,497 · 12-01 07:32 1,420 |

Every large perp cluster is a deploy minute (07:39, 11:44–45, 22:15–16, 06:25–26, 00:27–28, 02:48, 09:00 — reflog) except **12-03 22:05/22:06, which matches no deploy: open hypothesis** (a restart without a deploy is one consistent state; not read). The crypto spot clusters off the deploy minutes (01:41, 08:35, 07:32) are likewise **unexplained** (a live-feed reconnect replaying recent candles is one consistent state; not read).

**Conclusion, stated as Langston asked:** for these three classes, in this population, **reading (ii) — there is no first-availability instrument** (the stamp is the last write, re-made at each restart or update). The perps are **not** hours late. P5 therefore carries an **assumption**, labelled as one: crypto spot and perp bars are knowable at the end of their own minute. It is tested only indirectly, by the content offsets below; a perp sensitivity with one extra minute (the archiver's 60 s poll, `:40`) is reported, not graded.

**Content offsets — r2 values, superseded by A-5.3 (0.10); kept for the record** (same object and windows as A-5.1; `offset.csv`, `offset10s.csv`): crypto spot fit 0 s (3.02 bps) / test 0 s (2.67); crypto perp −10 s (3.44) / −10 s (2.95); xStock perp −10 s (7.91) / −20 s (7.22; −10 s = 7.3). Minute-level per-symbol fit → test argmins are stable except ETH/USD −1 → 0 (6.71 vs 6.68 bps at the fit offset) and PF_SPYXUSD −1 → −2 (4.68 vs 4.56). **Why the perps sit at −10 s rather than 0 is a hypothesis, not established** (one 10 s bin is the resolution limit; a bar open is the first trade of the minute while the comparison is a minute-mean mid).

### A-5.3 Content offsets, widened (r3 — answers C-1 and C-3)

**Object:** \|open of the 1-minute bar labelled T − mid of one ticker row\| / mid, in bps, binned by (ticker `captured_at` − T) in 10 s bins. **Population:** every symbol in the long-only trade population (crypto spot BTC/USD, ETH/USD; crypto perp PF_XBTUSD, PF_ETHUSD; xStock perp PF_AAPLXUSD, PF_GOOGLXUSD, PF_NVDAXUSD, PF_QQQXUSD, PF_SPYXUSD, PF_TSLAXUSD; xStock spot AAPL, ANT, GOOGL, NVDA, QQQ, SPCX, SPY, TSLA /USD), bars 14:30–15:30Z, tickers 14:20–16:00Z, every calendar date 11-17→12-02. **Fit = 11-17→11-25, test = 11-26→12-02. No holdout date (≥ 12-03) is read.** Bins: −300…+170 s (crypto, perps), +600…+1190 s (xStock spot). Query `offset_wide.sql` (64 statements, generated by `gen_wide.py`), raw `offset_wide.csv` (12,845 lines, 0 errors), summary `offset_wide_summary.txt` (by `wide_sum.py`).

**C-3, the four missing dates:** r2's date list skipped 11-22 (Sun), 11-23 (Mon), 11-29 (Sun), 11-30 (Mon). A date-list error, not a selection. Restored; xStock spot has data on 11-23 and 11-30 (7 fit days, 4 test days: 11-27, 11-30, 12-01, 12-02; ANT/USD 4 fit days from 11-20), crypto and perps on all 16 (9 fit, 7 test).

**C-1, interior minima:** **every pooled and per-symbol argmin is interior.** Errors at the scan edges are 6–120 bps against 1.4–11.6 bps at the minima. **Positive control:** xStock spot, all 8 symbols, argmin 900 s or 890 s in both windows (the 15-minute lag A-5.1 measures independently on the revision ledger).

| class | fit argmin (bps) | test argmin (bps) | per symbol, fit → test |
|---|---|---|---|
| crypto spot | 0 s (2.82) | 0 s (2.47) | BTC 0 → 0 · ETH 0 → 0 |
| crypto perp | −10 s (3.06) | −10 s (2.60) | XBT −10 → −10 · ETH −10 → −10 |
| xStock spot | 900 s (5.16) | 890 s (4.09) | all 8: 900 → 900 or 890 |
| xStock perp | −10 s (8.52) | −20 s (6.84) | see below |

**xStock perp, per symbol** (error at argmin; runner-up; error at the frozen −10 s; longs through 12-02 from `long_only_recut.txt`):

| symbol | fit argmin | test argmin | test runner-up | test error at −10 s | bins off −10 s (test) | longs | rung 2 (r3 bin rule, struck in r4) |
|---|---|---|---|---|---|---|---|
| PF_NVDAXUSD | −10 s (7.57; next 10.78) | −10 s (5.47) | −20 s (6.41) | 5.47 | 0 | 62 | filled |
| PF_QQQXUSD | −30 s (7.50) | −20 s (5.09) | −30 s (5.33) | 5.45 | 1 | 79 | filled |
| PF_TSLAXUSD | −20 s (10.51) | −20 s (10.24) | −30 s (10.29) | 11.00 | 1 | 62 | filled |
| PF_GOOGLXUSD | −20 s (9.61) | −40 s (7.87) | −20 s (7.89) | 8.33 | 3 | 53 | ~~uncovered~~ (struck in r4 — 0.11) |
| PF_SPYXUSD | −30 s (4.98) | −60 s (4.60) | −120 s (4.70) | 5.50 | 5 | 62 | ~~uncovered~~ (struck in r4 — 0.11) |
| PF_AAPLXUSD | −50 s (8.59) | −70 s (5.79) | −90 s (5.88) | 6.52 | 6 | 53 | ~~uncovered~~ (struck in r4 — 0.11) |

**Reading.** The pooled xStock perp −10/−20 s is carried by PF_NVDAXUSD, the only sharp curve. PF_SPYXUSD, PF_AAPLXUSD and PF_GOOGLXUSD have flat curves (runner-ups within 0.02–0.10 bps of the minimum, tens of seconds away), so **their content offset is not identified at 10 s**. ~~A per-symbol re-freeze would not rescue them: their own fit argmins also miss their test argmins by 2–3 bins.~~ **[Struck in r4: that argument counted bins; in bps the per-symbol fit offset lands within 0.49 bps of each test minimum.]** ~~⇒ Disposition (Langston's second option, applied by the Part 2 residual rule as written): their rung-2 trades are uncovered — 168 of 371 xStock perp longs (45.3%); PF_SPYXUSD alone 62 (16.7%). Rungs 1 and 3 are unaffected in coverage (rung 3 uses the rung-2 fills, so it inherits the same uncovered band). Proposed, for Langston to accept or strike: report those 168 as a separate sensitivity band filled at the class offset, shown and never graded or pooled.~~ **[r3 disposition struck in r4 — see below.]**

**r4 — per-symbol offsets and the bps residual (Langston D-1/D-2, `1581695175493689455`).** Same object and population as above. Each symbol's offset is its own **fit-window** argmin; the residual is its **test-window** error at that offset minus its own test-window minimum, in bps. Query: `resid_bps.py offset_wide.csv` → `resid_bps.txt` (reads only `offset_wide.csv`; no holdout date).

| symbol | frozen offset (fit argmin) | test error at frozen offset | test error at class −10 s | own test minimum (at) | residual at frozen offset | residual at class −10 s | longs | rung 2 |
|---|---|---|---|---|---|---|---|---|
| PF_AAPLXUSD | −50 s | 6.17 | 6.52 | 5.79 (−70 s) | 0.39 | 0.74 | 53 | filled |
| PF_GOOGLXUSD | −20 s | 7.89 | 8.33 | 7.87 (−40 s) | 0.01 | 0.46 | 53 | filled |
| PF_NVDAXUSD | −10 s | 5.47 | 5.47 | 5.47 (−10 s) | 0.00 | 0.00 | 62 | filled |
| PF_QQQXUSD | −30 s | 5.33 | 5.45 | 5.09 (−20 s) | 0.25 | 0.36 | 79 | filled |
| PF_SPYXUSD | −30 s | 5.09 | 5.50 | 4.60 (−60 s) | 0.49 | 0.90 | 62 | filled |
| PF_TSLAXUSD | −20 s | 10.24 | 11.00 | 10.24 (−20 s) | 0.00 | 0.76 | 62 | filled |

Longs sum to 371 (`long_only_recut.txt:37-43`, through 12-02). Residuals here subtract unrounded means; Langston's 0.38 / 0.02 / 0.24 for AAPLX / GOOGLX / QQQX subtract the two-decimal values, the same figures to 0.01 bps. **Positive control:** where the frozen offset equals the class offset (PF_NVDAXUSD), the two columns are identical, as they must be. **The other classes at their class offsets:** crypto spot and crypto perp residual 0.00 on all four symbols; xStock spot at 900 s at most 0.64 bps (SPCX/USD), every symbol within one bin. **No symbol in any class exceeds the 1.0 bps gate**, so the gate binds nothing today; it is a tripwire, frozen now so that any recomputation of the test window (for example after the P2 re-pull) is graded against a rule set before any return exists. **Sensitivity arm:** the class −10 s for all six xStock perps, shown beside the primary and never pooled or graded.

## A-6. Component census (each component this study reads)

Research only: nothing is written to an app table, nothing is scheduled, no service is started. The census asks who writes, reads, mutates, deletes and schedules each object **as it bears on whether our read is complete**.

| object | writes | deletes / moves | schedules | bearing on this study |
|---|---|---|---|---|
| `xstock_spot_ohlc_1m` | xStock path is the only writer (SIM:561) | retention sweep after 30 d hot (`server/scripts/b75-retention-sweep.ts`, `data_lifecycle`); snapshot lifecycle | price-cache ingest | 19a bars; re-pull needed (A-3) |
| `xstock_bar_revision_event` | revision writer (B-XSTOCK-BAR-AVAILABILITY) | retention sweep, **8 d hot** (`b75-retention-sweep.ts:201`), held until the capacity verdict exists (SM:14004–14023) | — | certification; already read for the holdout |
| four `*_ticker_snap` tables | ticker capture (SM:715, :723) | 30 d hot → B75 archive (SM:12397, :12532) | B75 archive job | rung 2 |
| `xstock_qd_probe_history` | `xstock-qd-probe-cron.ts` (SIM:86, :166) — exactly one writer | 90 d hot | node-cron, always on | rung 2 for xStock spot back to 09-14 |
| `data_archive_manifest` | B75 archive/rotator (SIM:2659) | rotator state machine | B75 jobs | the index of what can be rehydrated |
| `crypto_spot_ohlc_1m`, `crypto_perp_ohlc_1m`, `xstock_perp_ohlc_1m` | `ohlc-batch-writer.ts` generic upsert only (A-5.2; a table-name and symbol grep over `server/` finds the only production writer at `ohlc-batch-writer.ts:53`–`:55`; the other hits are reads, partition and retention lists, scripts that SELECT, and test fixtures; the `server/scripts` hits were seen at grep level only, `NOT RE-READ`). `xstock-ohlc-cache.ts:673`/`:856` set `captured_at = NOW()` on the xStock spot 60/15-minute **snapshot** tables, not these | retention sweep after 30 d hot | the two archivers (A-5.2) | content offsets; `arrived_at` is write-time (A-5.2) |
| `orb` strategy (`server/strategies/orb.ts`) | — | — | gated OFF (`strategy_gates.xstock_spot.orb.enabled`) | not run; its rules differ from 19a's (scope §2) |

Entry points this study adds: **none.** Reads are hand-run `dt-sql` queries and one rehydration CLI run under the deploy account.

## A-7. System Impact Map and System Manual read, per component

- **SIM:** `xstock-qd-probe-cron` (SIM:86, :166) — one singleton writer; `xstock_spot_ohlc_1m` writer path (SIM:561); B75 archive + rehydrate (SIM:2659, :2667, :565). Blast radius of this study: zero app state.
- **SM:** the durable ticker tables and their columns (SM:715, :723); xStock spot ticker daily partitioning (SM:12397); 30-day retention (SM:12532); the strategy table where `orb` sits (SM:12900); bar-frequency study (SM:13134); the bar availability contract (SM:14004–14023).
- **Governance gap (narrow):** the SM availability contract describes revision partitions and reader-visible availability but **names neither the table `xstock_bar_revision_event` nor its 8-day hot retention**; the SIM does not name the table either. Control: the same SM names `xstock_spot_ticker_snap` 11 times. **Disposition: folded into this batch** — one sentence in each at Step 10 (P12).
- Scope vs SM: no contradiction found. The scope's two rung-2 sentences (0.1) are corrected here, not in the SM.

## A-8. Provenance read

From scope §2 (re-read in full this step): `orb.ts` came in at `260cc8cc5` (B79 Step 3, dormant scaffolding) with its real rules at B79.0d (design header "Langston B79.0d Q1-Q7 lock 2026-05-09"). Its range is a calendar-fixed 14:30–15:00 UTC window, so it matches the New York open on 23 of 154 mornings (the November-onward mornings, after US clocks went back; scope `SCOPE.md:37`) and builds the range an hour late on the other 131. **The clean contrast is the 23 November-onward mornings, plus every fresh morning (all after Nov 1), reported on their own. The 131 are a time-shifted placebo, not a contrast.** Its "target 2×" realises about 1.3:1 (`RUNNING_ISSUES.md:874`, #90). Study record `5134b79d3`; KD-130 `a813e885a`; KD-178 `fca873ac4`; KD-179 `8a30adeb4`. DejaBrew pilot (SESSION_LOG 11-29): SPYx +11.1 bp (2 of 5), QQQx −21.0 bp (1 of 5). `bridge/canonical/`: not consulted for this step — no component's behaviour is changed and the strategy under study is defined by the scope, not by pre-governance intent. Recorded as a deliberate omission.

## A-9. Ledger search

`RUNNING_ISSUES.md` at the ref: #90 (`:874`, ORB `risk_reward_ratio` naming), #102 (`:945`, ORB early returns tag no null reason), #117 (`:966`, xStock active wire-in history), #203 (`:2458`, ORB enable=FALSE pending strategy-fit validation — **this study is evidence toward it, not a closure of it**), #238 (`:3071`, per-class `strategy_gates` seed), and the 2026-10-17 D.1 note (`:10333`, keep xStock strategies on until calibration). DejaBrew: **0 lines in RUNNING_ISSUES** (instrument: the same grep returns 1 line for "opening range"); the word appears only in plan, PM and method files. No finding here re-files an existing issue.

---

# PART 2 — FROZEN VALUES (proposed; frozen when Langston clears this document and before any holdout return is read)

| item | value | from |
|---|---|---|
| unit | trading morning; blocks of 5 consecutive mornings resampled together, 10,000 draws | scope §4/§5 |
| entry arm | **taker** at the next minute's open (A and B as 19a). No maker arm in this preliminary | method rev 4 (name the arm) |
| comparator (incremental) | **timing-matched control:** a long entry at the same clock minute on a morning of the same product with no break, same holding rule | scope §6 step 3 |
| comparator (absolute) | cash | method rev 4 |
| H (margin) | **0.05% per filled trade at rung 2** | scope §5 item 1 band |
| "unusually active" | opening 15-bar volume **≥ 80th percentile of the same product's previous 20 sessions** (earlier sessions only). Report the share of control mornings it fires on (~20% by construction) | scope §5 item 3 |
| placebo | the same rule with the range built one hour later | scope §6 |
| rung 2 content time | a quote's **content time = `captured_at` − the class offset**, frozen from the discovery-date fit (11-17→11-25), confirmed on 11-26→12-02: **xStock spot 900 s · crypto spot 0 s · crypto perp −10 s · xStock perp per symbol: PF_AAPLXUSD −50 s, PF_GOOGLXUSD −20 s, PF_NVDAXUSD −10 s, PF_QQQXUSD −30 s, PF_SPYXUSD −30 s, PF_TSLAXUSD −20 s** (each the discovery-window argmin at 10 s, `offset_wide`; the xStock perps per symbol since r4, Langston D-2). Resolution one 10 s bin. No holdout date is used to fit or confirm | A-5, A-5.3 (r4 table), 0.8, 0.10, 0.11 |
| rung 2 sensitivity arm | xStock perp at the **class −10 s** for all six symbols, same fill rule; shown beside the primary, **never pooled, never graded** | A-5.3 r4; Langston D-2 |
| rung 2 fill | buy at the **ask**, sell at the **bid**, from the **first quote of the same product whose content time is at or after the decision instant and no more than 10 s after it**; else the trade is **uncovered** (counted, never mid-filled). **A perp quote never fills a spot trade, nor the reverse.** Every refusal is logged with its deciding quantity (the content-time gap in seconds, or "no quote") | MEMORY price-side rule; method rev 4; Langston F-1 |
| rung 2 per-symbol residual | for each symbol, its **test-window error at its frozen offset minus its own test-window minimum, in bps**, reported beside its trades. A symbol whose residual exceeds **1.0 bps (0.20 × H)** has its rung-2 trades reported as **uncovered** rather than filled. **Binds nothing today:** worst xStock perp 0.49 bps (PF_SPYXUSD), worst any class 0.64 bps (SPCX/USD); 0 of 371 xStock perp longs uncovered by it. *(r3's bin-count version is struck, Langston D-1.)* | Langston F-1, C-1, D-1, D-2; A-5.3 r4 |
| rung 2 decision instant | 19a-comparable variant: the bar's label time (for xStock spot its content is captured ≈ label + 15 min). Availability variant (xStock spot): label + the measured first-arrival lag (P5), so its quote is captured ≈ label + 30–31 min. Crypto and perps: end of the bar's own minute (an assumption, A-5.2). Variants reported side by side, never pooled | A-5, F-1 |
| rung 3 fees | crypto 0.80% taker / 0.40% maker (source: #1010; its provenance question is still open on #1011, and the read-out says so); xStock 0.10% taker / −0.02% maker; perps at Kraken's published futures schedule; applied once to the same fills. **Taker-only is the conservative arm for xStocks** (the maker rebate is not counted) and the read-out says so | #1010, #1011; scope §6 |
| data completeness | rung-2 primary population = trades on proven (`source-count-matched`) or hot data; `unverified-legacy` trades reported as a separate band | 0.2 |
| search adjustment | gross search carries its own claim ID **19c-GROSS**; net read **19c-NET**. Each cell's one-sided 95% bound is Bonferroni-adjusted by the count of logged cells in its claim | method rev 4 |
| variants (discovery only, all logged) | range 10/15/20 bars; break window open+15…+44 / …+59; A hold 5/10/20 bars | scope §6 |
| worthwhile gain | per cell: **G/E** (absolute break-even) and **f\* = (L − H)/E**; state both and which binds (method `EDGE_FINDING_METHOD.md` reopening rule) | scope §5 row 5 |

**Decision rules → KD-234's three outcomes:**
- **works** — rung-3 absolute lower bound > 0 **and** incremental lower bound > H on holdout, sign matching discovery.
- **fee-blocked** — rung-2 absolute lower bound > 0 and incremental lower bound > H, **but** rung-3 absolute upper bound < 0 and incremental upper bound < H (the park rule). Reported with the fee that would make it work: the smaller of G/E and f\*.
- **edge not yet found** — everything else, including every cell the holdout is too thin to grade. Never "cannot work".

**Positive controls:** (1) a planted look-ahead variant (enter at the signal bar's own close) must show a gain the honest rule does not; (2) a synthetic planted edge (+0.10% added to every A exit on one product) must be recovered within its bound; (3) perp offset-0 alignment (A-5) already passed. **Negative controls:** the placebo and the timing-matched control must not show the effect.

## STUDY_FRAMEWORK §1 plan record (five rows)

| row | entry |
|---|---|
| question | Does a long-only opening-range break, and a reconstruction of DejaBrew's public rules, earn money before our fees on crypto spot, crypto perps, xStock spot and xStock perps; and if so, what fee would let it earn after them? |
| population | 989 verified discovery longs (A-1), 18 products, 4 groups, 04-27 → 12-02; holdout Dec 4 (apart) + Dec 7–11 |
| source | 19a wide-bar pull (re-pulled and hash-matched, A-3); four ticker tables + qd_probe, hot and warm (A-4) |
| controls | timing-matched control, time-shifted placebo, active-vs-ordinary contrast; positive controls above |
| decision rule | the three outcomes above, through the park rule |

**§2 candidate explanations, named before the run:** ordinary opening volatility; time of day; one product's trend (TSLA); feed timing on xStock spot (A-5). **Label: exploratory** (KD-216 — preliminary, no gate is set from it).

## F. P1 — THE FREEZE ENTRY (STUDY_FRAMEWORK §3)

| field | entry |
|---|---|
| freeze ID | **19c-FREEZE-1** |
| UTC stamp | **2026-12-13T15:35:21Z** (written; the registering commit is the one that adds this section, and its commit time is the durable stamp) |
| author / reviewer | CC-INFRA / Langston — r3 ruling `1581695175493689455`: PROCEED to the P1 freeze, amendment D-1/D-2 to land before it (this revision) |
| plan revision frozen | this document **r4**: Part 2 (every row), the decision rules, the controls, the §1 plan record; scope r2 (`R_OPENING_RANGE_DEJABREW_EDGE_SCOPE.md`, Langston PROCEED `1581656058449887272`) |
| data cutoff | discovery = every morning through **2026-12-02**; 12-03 excluded (A-2); holdout = **12-04 (reported apart) and 12-07 → 12-11**, opened once at P9 |
| frozen content offsets | crypto spot **0 s** · crypto perp **−10 s** · xStock spot **900 s** · xStock perp **per symbol**: PF_AAPLXUSD −50 s, PF_GOOGLXUSD −20 s, PF_NVDAXUSD −10 s, PF_QQQXUSD −30 s, PF_SPYXUSD −30 s, PF_TSLAXUSD −20 s (all fitted on 11-17 → 11-25 only) |
| residual gate | **1.0 bps (0.20 × H)** at the frozen offset against the symbol's own test minimum; **binds nothing today** (worst 0.49 bps xStock perp, 0.64 bps any class) — stated up front as a tripwire |
| sensitivity arm | xStock perp at the class −10 s, all six: shown, never pooled, never graded |
| decision rule | the three KD-234 outcomes in Part 2 (works / fee-blocked with the fee that would make it work / edge not yet found), unchanged |

**What was already seen before this freeze (§3: record what was collected and which outcomes people saw).** Discovery-period returns were seen: 19a's `RESULTS.md` and the long-only re-cut (0.3, 0.4) are mid-marked, discovery-only figures. **No rung-2 or rung-3 return exists for any symbol on any date, and no strategy outcome on any holdout date has been computed.** The STUDY_FRAMEWORK §4 disclosure, verbatim from A-2:

> ⚠️ **STUDY_FRAMEWORK §4 deviation, disclosed now:** holdout dates were opened on 2026-12-13 **for availability and timing only** — certification (`elig`, `late`), feed lag (`lag`, `arr`), and bar-vs-ticker alignment on Dec 8 and Dec 10 (`align`, `align8`, `perp`, `open`). No strategy return, signal, or trade outcome on any holdout date has been computed. The alignment reads compare bar closes to ticker mids, which are prices; they carry no rule outcome. **The r2 content-offset fits (`offset`, `offset10s`) use discovery dates only (11-17 → 12-02); no holdout date was read for them.** *(Langston accepted this disclosure in r1; it is carried verbatim into the P1 freeze and the read-out.)*

**Amendment 19c-AMD-1 (D-1/D-2), applied before the freeze.** UTC 2026-12-13T15:35:21Z · author CC-INFRA · reviewer Langston (`1581695175493689455`) · plan r3 (`367d85545`) → r4 · evidence: `offset_wide.csv` / `offset_wide_summary.txt` / `resid_bps.txt` (discovery-date bar-vs-quote price agreement only) · results visible: **none — per A-2, no rung-2 or rung-3 return has been computed for any symbol, so the arm is frozen before any return exists. That is why this is not outcome-shopping:** the per-symbol offsets are chosen on how well a bar's open matches a quote's mid in the fit window, which carries no strategy outcome · change: xStock perp offset per symbol, class −10 s as the sensitivity arm, bps gate replaces the bin gate · effect: all 371 xStock perp longs stay in rung 2 (r3's rule would have left 168 uncovered) · takes effect at 19c-FREEZE-1 and applies to the registered test.

**19c-AMD-2 — number retired unused.** Proposed twice as a crypto-perp coverage note and never applied: declined in r4, then withdrawn when the 16 Nov 3–12 sessions re-derived from warm archive bars (P2 receipt §5/§5a, `step3_p2_20261213/RECEIPT.md`). Nothing in Part 2 changed under it.

**Amendment 19c-AMD-3 (Dec 4 pooled apart), appended after the freeze.** UTC 2026-12-13T17:21:27Z · author CC-INFRA · reviewer Langston, CLEARED with edits (a)–(c) in `1581721432952668181` · evidence: P3 receipt (`step3_p3_20261213/RECEIPT.md` — certification and bar coverage only) · results visible: **none — no rung-2 or rung-3 return and no holdout outcome has been computed** · change: **the pooled holdout is the FIVE certified mornings Dec 7–11; Dec 4 is graded and reported apart, never pooled.** Its xStock spot certification is unreadable (`winner_missing` 90/90), which was registered at 0.5 before the freeze and is confirmed by P3, whose control returns 0 where bars are known missing · expected counts: **TSLA perp ~2.0 holdout longs and pooled xStock perp ~12 — PROJECTIONS, pro-rata from the 0.4 restate's 2.4 and 15 over six mornings (× 5/6), not counts; nobody has computed Dec 4** · effect: the five-morning count is the denominator for every pooled holdout cell; P13 states five pooled mornings plus Dec 4 apart · **reading a thin cell: "edge not yet found" on a cell of ~2 longs is uninformative about the edge, not evidence against it — the read-out must say so wherever such a cell is graded, so a null is never read as a refutation.**

**Amendment 19c-AMD-4 (xStock spot availability instant = the next bar's first reader-visible instant, read as-of), appended after the freeze.** UTC 2026-12-13T22:06:52Z · author CC-INFRA · reviewer Langston (direction agreed with blocking items in `1581752849837326448`; revision 1 not cleared in `1581782409970589757`; cleared in `1581794103719370944`) · evidence: P5 warm-ledger read at `d8ac599ce` (`step3_p5_20261213/P5_NOTES.md` §3 and `p5w_out/`) and the Dec 10 reads at `4e78eae24` (`visible_perbar_dec10.sql`, `clock_relations_dec10.sql`) — bar timing and bar content only · results visible: **none — no rung-2 or rung-3 return and no holdout outcome has been computed; the evidence is when each bar revision became visible to the reader and what it said (signal bar, range high, signal-bar close), on discovery dates only** · change: the frozen row "rung 2 decision instant", availability variant (xStock spot), read "label + the measured first-arrival lag" — the signal bar's own first arrival, per-date p50 904.5 s after its label over the 29 warm-ledger dates. A bar's first revision is a partial bar — its close differs from the final revision's by a per-date p50 of 4.24–13.12 bps over those 29 dates, and on the 105 cells the signal bar's by a p50 of 16.73 bps (max 86.82; `P5_NOTES.md` §3) — so the instant is restated as: **decision instant t = the first `visible_by` of bar L+1 (L = the signal bar), on the reader's own clock (`server/asset_classes/xstock_spot/availability-aggregator.ts` :260, `bool_or(visible_by > effective_cutoff)`, at `e4b099b77`); every bar the rule uses is read AS-OF t — its latest accepted revision with `visible_by ≤ t`, the bound inclusive — and never assumed final.** The bound is inclusive because the aggregator implements it so — `:260` makes a revision ineligible only when `visible_by > effective_cutoff` — and because one certifier call stamps every row it certifies with the same `visible_by` instant, and 13,895 of the 18,990 adjacent revision pairs read are exact ties, so a tied block at t comes in whole. The same UPDATE also sets `visible_seq = nextval('xstock_bar_visible_seq')`, distinct and strictly increasing within one call; it is the within-call order, and this rule deliberately does not use it. The as-of read is required, not an optimization: the certifier stamps one non-decreasing clock per call (`drizzle/migrations/2026-11-05-b-xstock-bar-availability-guard-wait.sql` :53, :60-62, :80-87 at `e4b099b77`) and nothing orders one bar's revisions against the next bar's — the repair pass certifies pending revisions by insert time across all bars (`server/services/passive-archive/xstock-bar-availability.ts` :704-708 at `e4b099b77`) — and the warm read found 11 non-repeat (290 counting repeat re-certifications) of 18,990 adjacent pairs out of order. The rung-2 fill for this variant keeps the frozen form: the ask of the first xStock spot quote whose content time is ≥ t and ≤ t + 10 s, i.e. the price a taker order sent at t meets; nothing captured after t enters the decision · effect: on the 105 exact cells the availability variant reads the same signal bar, range high and signal-bar close as the final record (105/105 — content equality: one cell, SPCX 11-30 14:50, read a non-final revision whose final is a payload-identical re-certification). It takes the decision 960.8–1,001.5 s after the signal bar's label (cell p50 964.0). **Against the frozen availability definition it replaces, the decision moves one bar later: +60.0 s (per-date p50 964.5 vs 904.5 — the next bar's label is 60 s later and its first arrival has the same lag).** Against the label-time variant, whose instant is the bar's label time (pre-audit `:232`), it is +964.0 s (cell p50 over the 105 cells). The entry quote is captured about 31 min after the signal bar's label (964 + 900 s). Over the 29 dates the largest decision lag is 1,022.9 s (2026-10-23). **The availability variant has two arms, reported separately and never pooled into one headline — the discipline `:229` applies to the sensitivity arm:** MEASURED — the 105 of 444 xStock spot longs on the 29 warm-ledger dates (2026-10-15 … 2026-12-02); ASSUMED — the other 339 (76%), on 105 dates from 2026-05-01 to 2026-10-14, graded at the measured lag distribution. The assumed arm is extrapolated backward past the creation of the instrument itself: `visible_by` and the certification machinery that produces the lag first exist in `2026-10-14-b-xstock-bar-availability-capture.sql` (no earlier migration names the column), so nothing in that arm was ever observed on this clock. What bounds it: the per-date p50 lag has an OLS slope of −0.14 s per calendar day, about 23 s across the 167-day backward reach — backward the slope implies a LONGER lag, putting the assumed arm's implied maximum near 1,046 s (1,022.9 + 23), still inside P6's open + 125 min — against a p50 of 964.0 and a per-date spread of 962.0–978.0 s; and all 7 symbols in the assumed arm appear in the measured arm (≥ 12 cells and 2,639 bars each; ANT/USD is measured only). Before any availability-variant exit is priced, P6 re-extracts the quotes P4 did not hold and refuses any exit still outside the extracted window (`step3_p6_20261213/P6_NOTES.md`).

**Amendment 19c-AMD-5 (xStock spot is priced at the label AND at label + 60 s; only the +60 s column is compared with 19a), appended after the freeze.** UTC 2026-12-14T00:39Z · author CC-INFRA · reviewer Langston, blocking item B-1 in `1581832129992728659` (disposition: fold into row 19c, same script, no new plan row) · evidence: `step3_p2_20261213/rerun2_trades.csv` (sha `9cf7bc7bb11a3788…`, = 19a byte for byte) and the 19a rule as P6b §1 restates it — bar timing only · results visible: **none — no rung-2 or rung-3 return and no holdout outcome has been computed** · change: the frozen row "rung 2 decision instant" (`:232`) calls the bar's label time the "19a-comparable variant". **It is not.** `signal_t` is the signal bar L's LABEL (`rerun2_trades.csv`: every xStock spot `signal_t` ends `:00`, max offset o+58); 19a enters at the open of bar L+1, i.e. at label(L) + 60 s, exits A at the close of L+10, i.e. label(L+10) + 60 s, and takes a B hit at the close of the hitting bar k, i.e. label(k) + 60 s. So 19a's price instants are **label + 60 s on all three legs**, and the "end of minute" row, not the label-time row, matches them. The label-time row prices 60 s early on all 444 xStock spot longs: its entry quote has content time label(L), before bar L has closed, so it buys before the close that makes the signal (a cheaper ask on a breakout), and its stop-exit bid is taken before the piercing bar has finished. The row is restated as: **xStock spot is priced at BOTH instants, side by side and never pooled — "label (P4 instant)" at label(X), the instant P4's coverage was measured on (`p4_cover.py:34`), and "end of minute (19a-matched)" at label(X) + 60 s. Every comparison with 19a uses the end-of-minute column.** The label column is kept only so P4's coverage stays reproducible; it reads the signal bar's close before that bar closes and is never graded as a tradable variant. The availability variant (AMD-4) is unchanged · effect: xStock spot gains one priced column; crypto spot, crypto perp and xStock perp are unchanged (they were already at label + 60 s). The +60 s column's quotes lie inside P6's extracted spans (P6 windows run to open + 125 min captured; P6b's extraction guard refuses and counts any leg that does not). MISTAKE: wrong-object [R-OPENING-RANGE-DEJABREW-EDGE] — the label-time row was called 19a-comparable in the freeze (`:232`) and again in the P6b design; 19a prices at label + 60 s.

**Amendment 19c-AMD-6 (P7 control grading).** UTC 2026-12-17T13:48:07Z · author INFRA Codex · reviewer Coltrane, P7 design r1 at `0b11dc1b58aac259d8dec76f058ab4a0d2a8c28f`, ruling on Discord request `1583117561954828401` · evidence: `step3_p7_controls_20261214/P7_NOTES.md` and the P6 discovery extract · outcomes available when amended: P6 discovery pricing had been seen. P7 controls and holdout outcomes remained unread.

- **D3, look-ahead control.** Keep the signal-close comparison as a diagnostic. Report the signal close to next-bar open price gap by group. The two instants coincide in rung 2 under AMD-5, so with identical fills and exits they select the same quote. Grade the signal-open versus honest-entry comparison on paired opportunities, with identical rule A exits, in each of the four groups. The primary xStock perpetual comparison must have a paired lower bound above zero at both rungs. A failed or ungradeable primary gate stops the readout. Carry forward both xStock spot availability arms and P6 riders (a)–(e).
- **D4, clock-time control.** For the absolute matched-control return at rung 2, `L > H` establishes material clock-time drift in the covered sample, `U < H` rules out drift of that size, and a bound touching or spanning `H` is inconclusive. Keep the matched incremental result in all cases. Freeze product-by-offset weights before pricing. Record unmatched counts and share the morning-block resampling draws across arms. Give the placebo a separate shifted no-break comparator. Route any rule B entry with nonpositive risk through `no_positive_risk`.

Any later change to Part 2 is appended here as 19c-AMD-2 onward with the same fields; this section is never rewritten.

---

# PART 3 — THE IMPLEMENTATION PLAN (each item → its finding)

| # | item | from |
|---|---|---|
| P1 | Commit the §3 freeze entry (UTC timestamp, the frozen table above, the variant list) **before** any holdout return is read — **done in r4: section F, 19c-FREEZE-1** | A-2, Part 2, F |
| P2 | Ask ANALYST (permitted by KD-237) to re-run the 19a bar job for discovery + holdout; reproduce `cb868ed8d203…` and the `basis.csv` checksums on discovery dates. **Load-bearing:** any mismatch stops the study and is reported | A-3 |
| P3 | Per-morning certification table for the holdout into the read-out: Dec 4 unreadable, Dec 7–11 certified (receipts committed) | A-3 |
| P4 | Rehydrate warm ticker objects **for signal mornings only** (the hours 14:30–16:00Z, plus 13:30–15:00Z in US summer time) under the deploy account into a private home folder; keep each `.completeness.json`; delete the copies at close. **Per restored object, report before use:** checksum verified (yes/no), rows, days present out of days in the label, and the share of rows with non-null bid and ask in 14:30–16:00Z; per signal, whether a quote within 10 s exists. A missing or unreadable object, or one with no bid/ask, makes its signals "uncovered", reported by count, never silently dropped | A-4, §R.1 |
| P5 | Score every xStock spot cell twice: 19a-comparable (label time) and availability-aware (label + measured lag). Carry A-5.2's labelled assumption for crypto and perps (knowable at the end of the minute), report the one-minute perp sensitivity, and note #1030 (perp volume short on the newest candle; `open` exact) wherever volume enters a rule (the "unusually active" cut) | A-5, F-2 |
| P6 | Build rung 2 and rung 3 on the same fills and opportunity IDs, with xStock perp content time at the **per-symbol frozen offsets** and the **class −10 s sensitivity arm** beside it (shown, never pooled); apply the 1.0 bps residual gate; uncovered trades counted per group with the deciding quantity | A-4, Part 2, A-5.3 r4 |
| P7 | Run the controls; a failed positive control stops the read-out until explained | Part 2 |
| P11 | **OBJ-1 practitioner baseline** (KD-238), each item labelled public rule / published result / Kyle's description / our inference — **`UNAUDITED`**: a reading task with no audit finding behind it. **Runs before P8** (Langston F-3), so the variant list is informed by practice | scope §7; KD-238 (`1-system-manual/pm/DECISIONS.md:262`) |
| P8 | Run the variant search on discovery only, after P11; log every cell | Part 2, F-3 |
| P10 | **DejaBrew:** reconstruct the rules from the public sources and count long signals and mornings per instrument; grade only if both thresholds are met (scope §5 item 4) — **`UNAUDITED`**: the rule reconstruction is an OBJ-1 output not yet written. **Runs after P11**, which writes it | scope §5 item 4; F-3 |
| P9 | Open the holdout once; grade by the decision rules | A-2 |
| P12 | Step 10: one sentence naming `xstock_bar_revision_event` and its 8-day hot window in the SM availability contract and the SIM; record the alignment, perp-control and content-offset reads as **the instrument** used to time the feeds (with the A-5.2 finding that `arrived_at` on the three non-xStock-spot bar tables is a write-time stamp) | A-7, A-5 |
| P13 | OBJ-3 preliminary read-out for Kyle and his colleague, plain language, stating what six holdout mornings can and cannot show; carries the §4 disclosure verbatim, the #1010/#1011 fee-source note, and that taker-only is the conservative xStock arm | A-2, Part 2, scope §7 |

Rows above are in **execution order**: P1 → P7, then P11 → P8 → P10, then P9, P12, P13. IDs are unchanged from r1.

Out of scope (scope §8): any change to `orb`, any gate, any calibration value, live or paper trading.

---

## R. Review record and claims not re-read

**CI for this step's commits:** `14e781cac` (the re-cut) rode run `49118493903` at `d37a0fc58`: TypeScript, Build and Docker green; **Test Suite red** on a migration manifest entry from another batch (`B-ROLLBACK-EPOCH-FORWARD`, owner CC-B, `c79b15692`), not this change, which adds no code path.
`3a40331fd` (r1) rode run `49122932682` at `0e393f4b8`: all four jobs green (TypeScript, Test Suite, Build, Docker). r2 `80a821ad7`: its own run `49126070297` and the next two containing runs (`49126225458`, `49126709070`) were all cancelled, superseded by later pushes from other sessions; r3 `367d85545`: its own run `49127653867` was cancelled, superseded; it rides run `49128230509` at `ce992815a`. **All four jobs green is owed before the Step-3 read-out, not before the freeze** (Langston, `1581695175493689455`); the r4 commit's run is checked per job after the push.

REVIEWER: claim-only · "name the objects that settle the rung-2 archive claim; what other states are consistent with them?" · 8 alternatives, 3 re-derived (restore writes: dissolved; tier: all warm, none cold-only; columns: present from April), 4 carried as P4 checks, 1 already disclosed (0.2) · re-derived y

REVIEWER (r2): claim-only · "name the objects that settle F-2 (`arrived_at`/`captured_at` = most recent write; the futures archiver re-writes after a restart); what other states are consistent?" · 5 alternatives or leads: (1) crypto spot shares the writer but its live producer re-writes the current minute — re-derived in part (subscription `:330`–`:333`/`:364`–`:371`, buffer `:253`; handler not fully read); (2) perps written once in normal running, newest candle never re-polled — re-derived (`:117`, `:158`; consistent with #1030); (3) restart re-write depends on how the mark starts — re-derived (`:76` empty map, immediate first poll); (4) a second writer at `xstock-ohlc-cache.ts:673`/`:856` — re-derived, dissolved (it writes the xStock spot 60/15-minute snapshot tables, A-6); (5) rows written before the `arrived_at` column existed are NULL — re-derived, dissolved for this population (0 NULL in `restamp.csv`) · re-derived y (partial: lead 1's handler)

**`NOT RE-READ`** (load-bearing, not routed to a fresh reader): the DejaBrew pilot figures (A-8, from SESSION_LOG); the crypto spot per-update handler path (A-5.2); the 12-03 22:05/22:06 and off-deploy crypto spot clusters (A-5.2, open hypotheses). **Removed from this list in r4:** the A-5.3 per-symbol argmins, the 371 long count and the r4 per-symbol residuals (Langston re-derived them from the committed receipts against a byte-identical staged copy, `1581695175493689455`; I re-derived the residuals with `resid_bps.py`). **Removed from this list in r2:** the 19a hash, job, `basis.csv` and the 23 / 131 split (Langston re-read them at `RESULTS.md:12/:17/:22` and `SCOPE.md:37`); the crypto spot counts (re-run with the query saved, A-4).

### R.1 Fresh reader

One mode-B reader, one pass, handed the claim alone: *executable bid/ask exists before 11-13 back to 04-01 (crypto perp 08-18) in the B75 warm archive, is restorable without app writes, and copies before mid-September may be incomplete.* It found the manifest, the exact-evidence ledger, the cold-readback table and the five B75 scripts itself, and named eight other states consistent with them. Each, with what was done:

| # | alternative state | disposition |
|---|---|---|
| 1 | manifest row present, file missing or unreadable | **open** — no ticker object has a cold-readback row (0 of 383; `tier.sql` below); P4 checks checksum per object |
| 2 | `source-count-matched` proves row counts, not non-null bid/ask | **open** — P4 reports the non-null share |
| 3 | older copies lack the size or bid/ask columns | **re-derived, dissolved for the columns** — present in the April schema (A-4); filled-in is item 2 |
| 4 | "proven" covers whole partitions, not gaps inside a day; 09-16 boundary unproven | **already disclosed** (0.2, A-4); 09-16 is `gate-deployed-unrecorded` and is counted with the unverified band |
| 5 | a monthly object may not cover every day of its month | **open** — P4 reports days present out of days in the label |
| 6 | restore may write to the database | **re-derived, dissolved** — two SELECTs only (A-4) |
| 7 | some objects may be cold-only | **re-derived, dissolved** — all 383 ticker objects are `tier=warm`, `state=active` |
| 8 | crypto perp may start later than 08-18 | **open, already partly known** — the 08-18 object is empty (A-4 table); P4 reports the first non-empty day |

`tier.sql` (staging, `dt-sql`, 2026-12-13): per ticker table × tier × state × completeness basis — every row `warm`/`active`; `readback_rows` 0 throughout; object counts 87 crypto perp, 36 crypto spot, 65 xStock perp, 195 xStock spot (= A-4). Receipt `step2_reads_20261213/tier.{sql,csv}`.
