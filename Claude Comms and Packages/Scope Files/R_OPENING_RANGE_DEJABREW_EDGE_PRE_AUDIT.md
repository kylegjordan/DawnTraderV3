# R-OPENING-RANGE-DEJABREW-EDGE — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture · SPRINT row 19c · MASTER_PLAN Infra item 5a · owner CC-INFRA · research only, no code path changes, no deploy
Scope: `R_OPENING_RANGE_DEJABREW_EDGE_SCOPE.md` r2 (Langston PROCEED `1581656058449887272` at `c41541ed4`; F1–F4 folded `51a2124e5`).
Decisions: KD-237, KD-238, KD-236, KD-234, KD-216, KD-176/177, KD-184/209. Method: `EDGE_FINDING_METHOD.md` rev 4 (`5d11caf57`), plan records per `STUDY_FRAMEWORK.md`. **The `edge-finding-method` skill was loaded for this step.**
**Every repo citation is at `origin/migration/aws-supabase` = `e2df7a291` unless it names another ref.** Every staging read went through `dt-sql` (`dt_reader`, KD-96) on 2026-12-13; raw receipts (each `.sql` with its unedited `.csv`) are in `R_OPENING_RANGE_DEJABREW_EDGE/step2_reads_20261213/` with a README.

---

## 0. PREVIOUSLY STATED → NOW (top, per §9.2)

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 0.1 | Executable bid/ask (rung 2) exists only from **2026-11-13**; scope §6: crypto perp variant B "has no spread measurement on any date"; qd_probe "cannot bound the April–October gap" | **Hot** ticker partitions start 11-01 (crypto spot, ETH from 11-04; xStock perp) and 11-13 (xStock spot; crypto perp). The **warm archive** holds verified ticker objects back to **04-01** (crypto perp from 08-18). Every crypto perp long (first 08-19) falls inside archived or hot ticker data | `partitions.csv`, `warm_archive.csv`. I read the first hot partition and took it for the start of the data. `MISTAKE: wrong-object [R-OPENING-RANGE-DEJABREW-EDGE] — the first hot partition is not the first captured quote; the B75 warm archive holds ticker history from 04-01` |
| 0.2 | (no completeness caveat on archived ticker data) | Archived ticker copies **April–August and half of September are `unverified-legacy`** (may be missing rows inside a day, `#1195`); proven `source-count-matched` copies start mid-September (xStock spot 14 of 30 September objects, crypto perp 14 of 30) and cover October–November | `warm_completeness.csv`; `server/scripts/b75-rehydrate.ts` header (B-B75-EXPORT-COMPLETENESS) |
| 0.3 | TSLA/USD variant B net **+0.020%** per trade | Long-only: **+0.097%** (n 65, 38 of 65 net wins). +0.020% was the both-sides figure | `long_only_recut.txt` from `scripts/analysis/r19c_bt1_wide_long_only_recut.py` (`14e781cac`) |
| 0.4 | Scope §4: expected holdout trades TSLA perp 0.80 a morning (~5); pooled xStock perp 4.66 a morning (~28) | Those were both-sides rates (717 / 154 mornings). Long-only through 12-02: TSLA perp 62 / 153 mornings = **0.41 (~2.4 over 6 holdout mornings)**; pooled xStock perp 371 / 153 = **2.42 (~15)** | same re-cut; the population is long-only (KD-237) |
| 0.5 | Scope §4/F1: each holdout morning is graded certified / pending / revised | **Dec 2, 3, 4: certification UNREADABLE** — the revision-ledger partitions are past the 8-day hot window, so `winner_missing` is 90 of 90 bars for every symbol. That is unreadable, not failed. **Dec 7–11: certified, 90 of 90 bars for all 8 symbols**; late revisions on Dec 8 and Dec 11 re-applied the same payload (`late_changed` 0 everywhere) | `elig.csv`, `late.csv`; retention 8 days at `server/scripts/b75-retention-sweep.ts:201` and `data_lifecycle` (`partitions.csv`) |
| 0.6 | Neither 19a `RESULTS.md` nor scope r2 accounts for feed delay | The xStock **spot** feed reaches us **~15–16 minutes after the bar label** (all 3,600 Dec 7–11 bars over 15 min; per-day p50 960.7–964.6 s). Folded in as an availability-aware variant (P5). Perps and crypto are unaffected. Already a known fact: `B_XSTOCK_FEED_SANITY_SCOPE.md:430`; not a new finding | `lag.csv`, `arr.csv`, `align.csv`, `perp.csv`, `align8.csv` |

---

# PART 1 — THE AUDIT

## A-1. Population: named, counted, tied out

**Source:** 19a wide-bar pull (KD-179, `8a30adeb4`): 18 products in 4 groups, 154 trading mornings 2026-04-27 → 2026-12-03, trade list re-cut by `scripts/analysis/r19c_bt1_wide_long_only_recut.py` (`14e781cac`, re-runnable; output `long_only_recut.txt`).
**Rules (unchanged from 19a, `RESULTS.md:33`):** range = the 15 one-minute bars from the New York open; signal = first close above the range high in bars open+15 … open+59 (long only). **A** = enter at the next minute's open, exit at the close of the 10th held bar. **B** = stop at the range low, target 1R, stop checked first, expiry at the close of bar open+89. `RESULTS.md:155`: no bar touched both stop and target, so stop-first never decided an outcome.

| step | trades | note |
|---|---|---|
| 19a trade list, both sides | 2,391 | |
| verified (19a certification) | 1,941 | ties to KD-179's 1,941 |
| verified longs | 999 | |
| **verified longs through 12-02 (discovery)** | **989** | Dec 3 excluded: under revision (`RESULTS.md:187`; Langston `1578162773186191441`) |

| group | longs | mornings | A gross % | A net % | B gross % | B net % | B net wins |
|---|---|---|---|---|---|---|---|
| crypto perp | 46 | 30 | −0.123 | −0.223 | +0.048 | −0.052 | 21/46 |
| crypto spot | 128 | 82 | +0.003 | −1.597 | −0.021 | −1.621 | 1/128 |
| xStock perp | 371 | 138 | +0.016 | −0.084 | +0.003 | −0.097 | 155/371 |
| xStock spot | 444 | 134 | +0.027 | −0.173 | +0.071 | −0.129 | 170/444 |

These are **19a's mid-marked figures (rung 1)**; net = rung 1 minus the per-class fee, not rung 3. **Control on the re-cut:** run both-sides, the script reproduces `RESULTS.md` exactly (crypto perp 102 at −0.091; crypto spot 261 at −1.573; xStock perp 717 at −0.077; xStock spot 861 at −0.168). Single-line leads (each discovery-only, unadjusted, n small): PF_TSLAXUSD B gross +0.246 / net +0.146 (n 62); TSLA/USD B gross +0.297 / net +0.097 (n 65); ANT n 5.
**Independent groups:** the unit is the trading morning (scope §4); resampling is in blocks of consecutive mornings.

## A-2. The fresh-date cut and what the holdout can carry

- Discovery: every morning through **Dec 2**. Dec 3 excluded (above).
- Holdout: **Dec 4, 7, 8, 9, 10, 11** (6 mornings), frozen at the last complete morning before this dispatch (Dec 11; Dec 12–13 are a weekend).
- **Dec 4 is uncertifiable** (0.5) and is reported apart from Dec 7–11, never pooled with them.
- Expected holdout longs (0.4): ~15 pooled xStock perp, ~2.4 TSLA perp. **Six mornings cannot grade a per-instrument claim**; they can only check that a pooled sign survives. The read-out says so (OBJ-3).
- ⚠️ **STUDY_FRAMEWORK §4 deviation, disclosed now:** holdout dates were opened on 2026-12-13 **for availability and timing only** — certification (`elig`, `late`), feed lag (`lag`, `arr`), and bar-vs-ticker alignment on Dec 8 and Dec 10 (`align`, `align8`, `perp`, `open`). No strategy return, signal, or trade outcome on any holdout date has been computed. The alignment reads compare bar closes to ticker mids, which are prices; they carry no rule outcome.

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
**The re-pull:** staging `/home/deploy/kd179` was deleted after the 19a pull (`RESULTS.md:27`). The holdout bars must be re-pulled and the re-pull must reproduce the 19a artifacts for the discovery dates before any §5 figure: same job (`wide_bars_job.sh`), same output hash (`cb868ed8…`) and `basis.csv` checksums. `NOT RE-READ` (hash and job name taken from the 19a record, not re-opened this step).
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
**Hot-data quality:** xStock perp 6 perps × 42 days, ~1,177 rows a day each, 0 bad (`rung2_xperp.csv`); qd_probe 64 of 65 weekdays with ≥17 of 18 buckets for 7 symbols in the winter-hours window and 630 of 630 buckets in the summer-hours window (`qd_cov*.csv`); crypto spot per-day counts in `rung2_crypto_spot_ticker_snap.csv` (query run inline, not saved — `NOT RE-READ`).
**Rehydration path:** `server/scripts/b75-rehydrate.ts` downloads archived JSONL.gz to a private local folder, verifies SHA-256, and **never writes app tables** (SIM:565; re-derived at `e2df7a291`: its only two database calls are SELECTs, `:153` on the manifest and `:197` on the exact-evidence ledger; every write is a local file, `:252`, `:324`, `:462`, `:517`). It prints each object's `completeness_basis` and writes a `.completeness.json` beside every file.

## A-5. Feed timing (xStock spot only)

- Bar **labels are true trade time**: the bar labelled T matches the xStock **perp** mid at offset 0 (`perp.csv`, `align8.csv`), and the open's volume spike lands on label 14:30 (`open.csv`).
- Bars **arrive ~15 minutes late**: first-arrival p0/p1/p50/p99 = +15:00.1 / +15:00.3 / +15:03.9 / +15:06.1 over 720 bars on Dec 10; final visible +16:04.5 (`arr.csv`). The spot **ticker** captured at T+15/T+16 matches bar T (`align.csv`).
- 19a scored the rules as if each bar were known at its label. A strategy on this feed would know the 15-bar range at about open+31, not open+15. **This is the availability question the scope did not ask; it is folded in as P5.** It does not change perps or crypto.
- Ledger: `B_XSTOCK_FEED_SANITY_SCOPE.md:430` (p50 952 s over 205,581 bars, 2026-09-01); disposition there "no work — withdrawn". Not refiled.

## A-6. Component census (each component this study reads)

Research only: nothing is written to an app table, nothing is scheduled, no service is started. The census asks who writes, reads, mutates, deletes and schedules each object **as it bears on whether our read is complete**.

| object | writes | deletes / moves | schedules | bearing on this study |
|---|---|---|---|---|
| `xstock_spot_ohlc_1m` | xStock path is the only writer (SIM:561) | retention sweep after 30 d hot; snapshot lifecycle | price-cache ingest | 19a bars; re-pull needed (A-3) |
| `xstock_bar_revision_event` | revision writer (B-XSTOCK-BAR-AVAILABILITY) | retention sweep, **8 d hot**, held until the capacity verdict exists (SM:14004–14023) | — | certification; already read for the holdout |
| four `*_ticker_snap` tables | ticker capture (SM:715, :723) | 30 d hot → B75 archive (SM:12397, :12532) | B75 archive job | rung 2 |
| `xstock_qd_probe_history` | `xstock-qd-probe-cron.ts` (SIM:86, :166) — exactly one writer | 90 d hot | node-cron, always on | rung 2 for xStock spot back to 09-14 |
| `data_archive_manifest` | B75 archive/rotator (SIM:2659) | rotator state machine | B75 jobs | the index of what can be rehydrated |
| `orb` strategy (`server/strategies/orb.ts`) | — | — | gated OFF (`strategy_gates.xstock_spot.orb.enabled`) | not run; its rules differ from 19a's (scope §2) |

Entry points this study adds: **none.** Reads are hand-run `dt-sql` queries and one rehydration CLI run under the deploy account.

## A-7. System Impact Map and System Manual read, per component

- **SIM:** `xstock-qd-probe-cron` (SIM:86, :166) — one singleton writer; `xstock_spot_ohlc_1m` writer path (SIM:561); B75 archive + rehydrate (SIM:2659, :2667, :565). Blast radius of this study: zero app state.
- **SM:** the durable ticker tables and their columns (SM:715, :723); xStock spot ticker daily partitioning (SM:12397); 30-day retention (SM:12532); the strategy table where `orb` sits (SM:12900); bar-frequency study (SM:13134); the bar availability contract (SM:14004–14023).
- **Governance gap (narrow):** the SM availability contract describes revision partitions and reader-visible availability but **names neither the table `xstock_bar_revision_event` nor its 8-day hot retention**; the SIM does not name the table either. Control: the same SM names `xstock_spot_ticker_snap` 11 times. **Disposition: folded into this batch** — one sentence in each at Step 10 (P12).
- Scope vs SM: no contradiction found. The scope's two rung-2 sentences (0.1) are corrected here, not in the SM.

## A-8. Provenance read

From scope §2 (re-read in full this step): `orb.ts` came in at `260cc8cc5` (B79 Step 3, dormant scaffolding) with its real rules at B79.0d (design header "Langston B79.0d Q1-Q7 lock 2026-05-09"). Its range is a calendar-fixed 14:30–15:00 UTC window, so it matches the New York open on 23 of 154 mornings and builds the range an hour late on the other 131 (the clean contrast, used as the time-shifted placebo below). Its "target 2×" realises about 1.3:1 (`RUNNING_ISSUES.md:874`, #90). Study record `5134b79d3`; KD-130 `a813e885a`; KD-178 `fca873ac4`; KD-179 `8a30adeb4`. DejaBrew pilot (SESSION_LOG 11-29): SPYx +11.1 bp (2 of 5), QQQx −21.0 bp (1 of 5). `bridge/canonical/`: not consulted for this step — no component's behaviour is changed and the strategy under study is defined by the scope, not by pre-governance intent. Recorded as a deliberate omission.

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
| rung 2 fill | buy at the **ask**, sell at the **bid**, from the latest quote captured at or before the decision instant and **no older than 10 s**; else the trade is **uncovered** (counted, never mid-filled) | MEMORY price-side rule; method rev 4 |
| rung 2 xStock spot timing | the decision instant is the bar's **availability** time (label + observed lag, P5) for the availability variant; label time for the 19a-comparable variant. Both reported, never pooled | A-5 |
| rung 3 fees | crypto 0.80% taker / 0.40% maker; xStock 0.10% / −0.02%; perps at Kraken's published futures schedule, applied once to the same fills | MEMORY fee table (#1010); scope §6 |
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

---

# PART 3 — THE IMPLEMENTATION PLAN (each item → its finding)

| # | item | from |
|---|---|---|
| P1 | Commit the §3 freeze entry (UTC timestamp, the frozen table above, the variant list) **before** any holdout return is read | A-2, Part 2 |
| P2 | Ask ANALYST (permitted by KD-237) to re-run the 19a bar job for discovery + holdout; reproduce `cb868ed8…` and `basis.csv` on discovery dates; any mismatch stops the study and is reported | A-3 |
| P3 | Per-morning certification table for the holdout into the read-out: Dec 4 unreadable, Dec 7–11 certified (receipts committed) | A-3 |
| P4 | Rehydrate warm ticker objects **for signal mornings only** (the hours 14:30–16:00Z, plus 13:30–15:00Z in US summer time) under the deploy account into a private home folder; keep each `.completeness.json`; delete the copies at close. **Per restored object, report before use:** checksum verified (yes/no), rows, days present out of days in the label, and the share of rows with non-null bid and ask in 14:30–16:00Z; per signal, whether a quote within 10 s exists. A missing or unreadable object, or one with no bid/ask, makes its signals "uncovered", reported by count, never silently dropped | A-4, §R.1 |
| P5 | Score every xStock spot cell twice: 19a-comparable (label time) and availability-aware (label + measured lag) | A-5 |
| P6 | Build rung 2 and rung 3 on the same fills and opportunity IDs; uncovered trades counted per group | A-4, Part 2 |
| P7 | Run the controls; a failed positive control stops the read-out until explained | Part 2 |
| P8 | Run the variant search on discovery only; log every cell | Part 2 |
| P9 | Open the holdout once; grade by the decision rules | A-2 |
| P10 | **DejaBrew:** reconstruct the rules from the public sources and count long signals and mornings per instrument; grade only if both thresholds are met (scope §5 item 4) — **`UNAUDITED`**: the rule reconstruction is an OBJ-1 output not yet written | scope §5 item 4 |
| P11 | **OBJ-1 practitioner baseline** (KD-238), each item labelled public rule / published result / Kyle's description / our inference — **`UNAUDITED`**: a reading task with no audit finding behind it | scope §7 |
| P12 | Step 10: one sentence naming `xstock_bar_revision_event` and its 8-day hot window in the SM availability contract and the SIM | A-7 |
| P13 | OBJ-3 preliminary read-out for Kyle and his colleague, plain language, stating what six holdout mornings can and cannot show | A-2, scope §7 |

Out of scope (scope §8): any change to `orb`, any gate, any calibration value, live or paper trading.

---

## R. Review record and claims not re-read

**CI for this step's commits:** `14e781cac` (the re-cut) rode run `49118493903` at `d37a0fc58`: TypeScript, Build and Docker green; **Test Suite red** on a migration manifest entry from another batch (`B-ROLLBACK-EPOCH-FORWARD`, owner CC-B, `c79b15692`), not this change, which adds no code path.

REVIEWER: claim-only · "name the objects that settle the rung-2 archive claim; what other states are consistent with them?" · 8 alternatives, 3 re-derived (restore writes: dissolved; tier: all warm, none cold-only; columns: present from April), 4 carried as P4 checks, 1 already disclosed (0.2) · re-derived y

**`NOT RE-READ`** (load-bearing, not routed to a fresh reader): the 19a artifact hash and job name (A-3); the `rung2_crypto_spot_ticker_snap.csv` counts (inline query); the DejaBrew pilot figures (A-8, from SESSION_LOG); the 23 / 131 mornings split (A-8, from scope §2).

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
