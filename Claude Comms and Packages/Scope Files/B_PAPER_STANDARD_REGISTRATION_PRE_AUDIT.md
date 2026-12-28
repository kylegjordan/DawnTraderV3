# B-PAPER-STANDARD-REGISTRATION — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

change-class: non_architecture

> **Batch:** `B-PAPER-STANDARD-REGISTRATION` · `SPRINT_TO_LIVE_PLAN.md` row 8 · `MASTER_PLAN.md` item 5 · **Owner:** CC-C (ANALYST Claude) + Langston · **Kyle approves the numbers.**
> **Scope:** `Claude Comms and Packages/Scope Files/B_PAPER_STANDARD_REGISTRATION_SCOPE.md` r5 (same commit as this file). **r5 (2026-12-07)** folds Langston's Step-2 CHANGES-NEEDED (Discord `1579277511752159363`): §0 rows 7-10, §C1, §C2 and §7 P2/P5/Order. Step 1 PROCEED with four Step-2 conditions, C1-C4: Langston, Discord `1579267966799974502`, graded ref `04fca74d8`.
> **Ref for every code and ledger citation below: `04fca74d8`** (Langston's graded ref), unless another ref is named. Database reads: `dt-sql` on staging, read-only, 2026-12-06 UTC.

---

## 0. PREVIOUSLY STATED / NOW / REASON

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | OBJ-8 control window `[2026-09-15, 2026-09-29)` (scope r2/r3) | `[2026-09-14T21:46:59Z, 2026-09-28T21:46:59Z)` | r12's own window is a rolling 14 days ending at its introducing commit `5365f1f16`; the calendar window is not the window r12 measured |
| 2 | xStock control 40 closes / −$24.19 (calendar window) | 41 closes / 40 filled / −$28.426460 | the rolling window keeps one CRCL/USD row (below); it now reproduces r12 exactly |
| 3 | xStock residual "$4.24" (scope r2) | −$4.233850, one row: CRCL/USD `3e403a1e-b497-4e80-99e6-a3423a1a9f53`, closed 2026-09-14T23:21:33Z, organic | "$4.24" was a difference of rounded totals; the residual is exactly one row at the window edge |
| 4 | v6 re-anchor's effect on sizing "unmeasured" (scope r3) | `getMoneyHeld` $513.72 → $1,156.28, +$642.56 (62.6 % of the $1,026.60 stand-in, row 7) — a reconstruction, §C2 | reconstructed from `closed_trades` and `portfolio_anchor_events` at today's code (Langston C2) |
| 5 | `#1080` am.2 at `RUNNING_ISSUES:10442`, `#1171` at `:11170` (scope r3) | `:10443` and `:11171` at `04fca74d8` | both r3 citations were blank lines at that ref (read) |
| 6 | System Impact Map lines 851 / 855 (scope r1-r3) | 859 (DB-governed sizing inputs) / 863 (`getMoneyHeld` capital source) | 851 is blank and 855 is a "File" line at `04fca74d8` (read) |
| 7 | v6 move +125 % (of the pre-event $513.72); drift 11 % (of the post-event $1,156.28) (r4) | 62.6 % and 12.6 %, both of one denominator: the window's starting capital, illustrated on the live `MONEY_HELD` line of 2026-12-06T23:10:58Z, $1,026.60 | the rule stated X on one basis and its magnitudes on two others (Langston item 1) |
| 8 | size gap 2.15× vs 2.25× "consistent with the 0.97 buffer and per-trade floors" (r4) | size is a constant ~4.85 % of money held at every open; the gap is money held drifting inside each side | the buffer is a pure multiplier (`active-position-sizing.ts:92-95`, `:105-107`) and cancels in a ratio (Langston item 3) |
| 9 | 69 opens before / 34 after (r4) | 70 / 33 | r4 split at the truncated second 07:41:46Z; split at the anchor's exact instant 07:41:46.30997Z, one crypto open (SKR/USD, 07:41:46.085Z) falls before it, 225 ms early |
| 10 | P2 receipt carries the frozen capital, committed first (r4) | P2 freezes configuration now; starting capital is read at the window anchor into P5's ledger | a receipt taken now satisfies "precedes the anchor" while its capital is stale by the time the window opens (Langston item 2) |

---

## 1. The six sources — which were read

| # | source | read? | what |
|---|---|---|---|
| 1 | **Code at the ref** | ✅ | `guardrail-settings.ts:191-241` (`getMoneyHeld`; sum `:213-214`; retention throw `:204-207`); `active-position-sizing.ts:262-265` (the sizer's input); `portfolio-anchor-service.ts:152` (`executeReanchor`), `:216-248` (`reanchorToLive`: mirror balance `:191`, `:222-230`; durable alert `:234-248`), `:41` (`OPERATOR_REBASE_REASONS`), `:158-163` (override refusals); `storage.ts:3839-3851` (`getStraddleEntryCostAt`); `friction-divergence-evaluator.ts:194`; `server/scripts/paper-reset-3000.ts:263-266`; `routes.ts:11172`; `server/startup/portfolio-initializer.ts:52` |
| 2 | **Live data and logs** | ✅ | `portfolio_anchor_events` (paper, all 6 rows, re-read 2026-12-06 23:10Z); r12-window lanes (all 144 organic: crypto 103, xStock 41, zero exploration); `closed_trades` (control windows, reconstruction, size control); `guardrails_v2` (paper: 5 / 100 / 15, `last_updated` 2026-10-06); the `MONEY_HELD` line in `out.log` (2026-12-06T22:13:27Z and 22:34:28Z) |
| 3 | **System Impact Map** | ✅ | lines 94, 125, 143, 144, 214-215, 859, 863, 868 — §3 below |
| 4 | **System Manual** | ✅ | lines 3720, 3729, 3833, 3834, 4387-4389 — §3 below |
| 5 | **The ledger** | ✅ | `#618` note *"THE STRADDLE TERM HAS ONE UNGUARDED AUTOMATIC MINTER"* (`RUNNING_ISSUES:2845` at `04fca74d8`; `:2849` at `ba709a920`); `#1080` am.2 (`:10443`); `#1171` (`:11171`); `#1079`, `#1083`, `#1085`, `#1087` (cite the proposal; stay with their rows); §9.5(b-ii) search: no open entry owns row 8, none reports the anchor-event void as a defect |
| 6 | **`bridge/canonical/`** | ✅ | no paper-standard or anchor-sizing material (searched at Step 1, scope §5) |

**Provenance (§9.5(b)):** the money-held basis is `B-BALANCE-SESSION-PAIRING` (CC-C, deployed `e0e68dfdb` 2026-11-07, `BATCH_CATALOG.md:1582`), built so sizing stops inheriting the circuit breaker's session clock. The auto re-anchor is `P19-B8.2` (CC-B, deployed `71c9d81bd` 2026-07-05, `BATCH_CATALOG.md:461`), built so paper's friction never drifts far from what the real Kraken balance would pay. **Each was right for its purpose; their composition is what moves size.** P19-B8.2 predates `getMoneyHeld` by four months, so when it was built a re-anchor really was "a BALANCE event only" (System Manual 4388). Since 2026-11-07 the same event also resets the two other terms of the sizer's capital. That is outcome (2) of rule 24 — working as designed, unaddressed — and it is already the `#618` note's, owner CC-C. Not refiled.

---

## 2. Writer census — who can move the anchor (§9.5(a-ii))

`executeReanchor` (`portfolio-anchor-service.ts:152`) is the sole writer of `portfolio_anchor_events` and the paired `portfolio_state` row. Every caller at the ref:

| caller | reason written | operator act? | in a window, it… |
|---|---|---|---|
| `routes.ts:11172` (start-new flow) | `start_new` | yes | is an operator act; the OBJ-9 freeze covers it |
| `server/scripts/paper-reset-3000.ts:263` | `measurement_override` (refuses without a note, `:158-163`) | yes | same |
| `server/startup/portfolio-initializer.ts:52` | `launch_snap` | yes (Phase-21 hook) | not reachable in paper's window |
| `reanchorToLive` → `:225`, called only from `friction-divergence-evaluator.ts:194` | `auto_divergence` | **no** | **fires with nobody acting — the third void path (scope OBJ-6 point 4)** |

The ledger agrees: 6 paper rows, two of them `auto_divergence` (v4, v6).

| v | at (UTC) | balance | reason |
|---|---|---|---|
| 1 | 07-14 14:57 | 878.00 → 824.11 | start_new |
| 2 | 07-15 15:50 | 824.11 → 2,400.00 | measurement_override |
| 3 | 07-16 13:37 | 2,400.00 → 2,250.00 | measurement_override |
| 4 | 08-12 04:19 | 2,250.00 → 824.11 | **auto_divergence** |
| 5 | 10-06 15:52 | 824.11 → 820.00 | measurement_override |
| 6 | 11-20 07:41:46 | 820.00 → 824.11 | **auto_divergence** |

---

## 3. System Impact Map and System Manual, per component

| component | System Impact Map | System Manual | finding |
|---|---|---|---|
| Per-mode guardrails (`guardrails_v2`) | 94 | 3720-3729 | consistent; 3729 is dated "at the 2026-10-06 reset" ($820, $39.77) and is correct **as history** — the live basis is $1,026.60 (§C2). Not a contradiction; r14 cites 3729 as dated |
| Exploration-lane marker (organic vs exploration) | 125 | — | consistent; r12 already grades organic only, and §3 of the scope found no exploration rows in 14 days |
| Balance readers, uncapped | 144 | — | consistent |
| Anchor ledger and auto re-anchor | 143 | 4387-4389 | **SILENCE (flagged).** Both say a re-anchor is a balance event; System Manual 4388 says *"A re-anchor is a BALANCE event only"*. Since 2026-11-07 it also zeroes realized-since and re-bases the straddler term of `getMoneyHeld`, so it moves paper trade size (§C2: v6 ≈ 2.2×). Neither map says so. **Disposition 1 — folded into this batch's Step 10**: one dated content line beside System Manual 4388 and System Impact Map 143/863, pointing at `#618`'s note. Not a code change |
| Kill switch, per mode | 214-215 | 3833 | consistent; S4's kill-switch half is the existing control, untouched |
| DB-governed sizing inputs | 859 | 3720 | consistent |
| `getMoneyHeld` capital source | 863, 868 | 3834 | consistent with code (`:213-214`); 863 already names "residual automatic-anchor semantics … remain on `#618`", which is the same gap as the silence above, so the Step-10 line lands beside it |
| Session-paired breaker denominator | 863 | 3833 | consistent; S4 does not use it (scope OBJ-6 point 2) |

**No contradiction between scope and either map.** One silence (row 4), folded.

---

## 4. Langston's four Step-2 conditions — answered

### C1 — the segment-or-void criterion, decided
**Criterion: the magnitude of the move in `getMoneyHeld` across the event, in either direction, gross** (r5, C-1) — the sizer's own input (`active-position-sizing.ts:262-265`). Not net of the reset, because `reanchorToLive` writes only the live mirror balance (`portfolio-anchor-service.ts:191`, `:222-230`), so every re-anchor resets the realized-since term to zero and re-bases the straddler term, and both move trade size.
**Rule:** |move| ≥ X **in either direction** (r5 Step-2 condition C-1; share of the window's starting capital, read at the window anchor into the OBJ-5 ledger) ⇒ the window **voids**; |move| < X ⇒ **segment** (closes keep counting toward the OBJ-4 floors; each segment reported with its own sizing basis; S4's denominator stays that starting capital). X is Kyle's; CC-C recommends 10 %, below the 12.6 % that realized P&L alone drifted money held in the 16 days after v6. **r5: one denominator** — X and every magnitude here are shares of the starting capital, illustrated on today's $1,026.60 stand-in.
**What that means in practice:** an automatic re-anchor on a book with realized P&L or open positions moves far more than any sensible X (v6: 62.6 % of the stand-in), so it voids. Whether an event segments is read from its measured move, never from its shape (C-2): v5, an operator anchor on a flat book, moved −$1,534.74 (149.5 % of the stand-in), and v4 −$1,584.31 — two of three events moved down. ⇒ **OBJ-9 freeze item for Kyle: hold the automatic re-anchor off for the window, or accept that one firing voids it.** Whether a re-anchor *should* re-base money held this way is the `#618` note (above), cited not refiled.

### C2 — the v6 move, reconstructed
**A reconstruction at today's code, not a receipt.** The `MONEY_HELD` log line for 2026-11-20 is out of reach (the out stream's archives begin 2026-11-29), so the before/after is rebuilt from the stores `getMoneyHeld` reads. Query: `closed_trades` (paper; `close_reason` not `never_filled`/`hard_reset`) and `portfolio_anchor_events`, per event: before = prior balance + entry cost of positions open at the prior anchor + realized P&L between the anchors; after = new balance + entry cost of positions open at the new anchor.

| event | before | after | move | parts |
|---|---|---|---|---|
| v4 2026-08-12 | $4,023.85 | $2,439.54 | −$1,584.31 | — |
| v5 2026-10-06 | $2,354.74 | $820.00 | −$1,534.74 | operator act, flat book |
| **v6 2026-11-20** | **$513.72** | **$1,156.28** | **+$642.56 (62.6 % of $1,026.60)** | balance +$4.11 · realized reset +$306.28 (918 closes) · straddler re-base +$332.17 (13 positions) |

**Cross-check against a live receipt:** the straddler term, $332.17 over 13 positions, equals the live `MONEY_HELD` line's 332.17 / 13 (2026-12-06T22:13:27Z) — the term is constant for the life of an anchor (`storage.ts:3839-3851`), so a December line still reads the November value.
**Independent control — what the sizer actually did (r5, restated; Langston item 3).** Window: paper opens from 2026-11-19T07:41:46Z (24 h before the anchor) to 2026-11-20T21:00Z, before the only sizing-path commit that day (`ee1728451`, 21:57Z); `closed_trades`, `close_reason` not `never_filled`/`hard_reset`; split at the anchor's exact instant 07:41:46.30997Z. Size = `quantity × entry_price`; money held at each open = anchor balance + straddler entry cost + realized P&L of closes since the anchor and before the open.

| side | class | opens | median size | median money held | median size ÷ money held |
|---|---|---|---|---|---|
| before v6 | crypto | 11 | $25.19 | $521.46 | |
| before v6 | xStock | 59 | $25.89 | $535.58 | |
| **before v6** | **all** | **70** | **$25.82** | **$533.51** | **0.04848** (0.04753-0.04926) |
| after v6 | crypto | 0 | — | — | — |
| **after v6** | **xStock (= all)** | **33** | **$55.54** | **$1,145.49** | **0.04849** (0.04843-0.04858) |

**What it shows.** Size is a constant share of money held, 5 % × the 0.97 buffer = 0.0485, on both sides: the buffer (`active-position-sizing.ts:92-95`) is a pure multiplier in `tradeNotional` (`:105-107`) and `resolveEffectivePositionPct` is the identity (`:41-43`), so the buffer cancels in a before/after ratio and cannot explain the gap. **The gap is in-window drift:** money held moves with every close, so the 70 pre-event opens were sized off a median $533.51, higher than the $513.72 instant, and the 33 after off $1,145.49, lower than $1,156.28. 1,145.49 ÷ 533.51 = 2.147, the observed 2.15× (against the instant-to-instant 2.25×). **Limit:** no crypto open falls after v6 in the window, so the crypto side after the event is unmeasured; xStock carries both sides (59 / 33).
**Settings states excluded (three surfaces):** `guardrails_v2` paper `last_updated` 2026-10-06; the only sizing-path deploy that day is `ee1728451` at 21:57Z, after the window; `module_constants` writes dated 2026-11-19 to 11-20 are three `entry_gate` rows at 11-20T23:25:52Z, after the window, none on the sizing path. **Limit:** `module_constants.updated_at` keeps only each row's latest write (1,089 rows, newest 2026-12-04), so a write inside the window later overwritten would not show; the constant 0.0485 share on both sides is the evidence that the sizing terms did not move.
**Re-derivable:** the SQL and its raw output, including the 103-row per-open dump the medians recompute from, are committed at `scripts/analysis/paper_standard/c2/` (`c2_v6_reconstruction`, `c2_size_by_class_and_settings`, `c2_size_share_summary`, `c2_v6_open_rows`, each `.sql` + `.out.csv`). The reads themselves are `dt-sql` on staging and remain CC-C's; the committed rows are what make them second-party checkable. ➕ **Moved 2026-12-27 (`B-BALANCE-CORRECTNESS-PROOF` P1):** `c2_v6_reconstruction.sql` now lives at `scripts/analysis/balance_proof/balance_proof_reconstruction.sql`, where it is extended into the balance proof; `git log --follow` on the new path reaches this version. Its `c2_v6_reconstruction.out.csv` stays here as the output of this batch's run.
`REVIEWER: claim-only · what other states are consistent with the v6 +125 % / $25→$55 size step · 8 alternatives; #1 guardrail write excluded (paper last_updated 10-06), #2 sizing deploy excluded (sole sizing-path commit ee1728451 at 11-20T21:57Z, after the 07:41Z step), #3 = the reconstruction (straddler term matches live log 332.17/13); MONEY_HELD and [B6][SIZING] logs out of reach (out archives from 11-29) · re-derived y` — **r5 correction:** that reader's #5 ("ratio 2.15 vs 2.25 consistent with 0.97 buffer/floors") was wrong and is withdrawn; Langston item 3 replaced it with in-window drift, measured above, and added `module_constants` as the third settings surface.

### C3 — the detector: only the before/after pair is owed
The event half exists: `reanchorToLive` writes a durable system alert on every firing (`portfolio-anchor-service.ts:234-248`). What no detector records is the size of the move. ⇒ **`#1080`'s Step 1 owes only the before/after `MONEY_HELD` pair at the event**, so the C1 rule can be applied from a receipt rather than a reconstruction. Stated in r14 as a dependency on row 3n.y; not built here.

### C4 — the carve-out's mechanism is Kyle's
Proposal :125(ii) and `#1080` am.2 (`RUNNING_ISSUES:10443`) hold size near $145 by moving the percent. On today's basis that cannot be met (20 slots × $145 = $2,900 against $1,026.60 at 100 % exposure). Fixed-percent (size floats with the book) or fixed-size (the percent moves) is Kyle's. **r14 states both forms, PENDING KYLE; the same commit appends a PENDING KYLE line to `#1080` am.2**, append-only, saying the $145 is dead-basis and naming the two forms.

---

## 5. Other measured facts the plan rests on

- **OBJ-8 control reproduces exactly** on r12's window `[2026-09-14T21:46:59Z, 2026-09-28T21:46:59Z)`, `mode='paper'`, `closed_at IS NOT NULL`, organic: crypto 103 closes / 99 filled / −$5.743308; xStock 41 / 40 / −$28.426460. The calendar window differs only by the CRCL row (§0 row 3). Crypto had no closes in either edge zone.
- **Live paper guardrails:** `max_position_percent_pct` 5.00, `max_total_exposure_pct` 100.00, `daily_loss_kill_switch_pct` 15.00; `last_updated` 2026-10-06 (the table has no `updated_at`).
- **Retention read-site:** `getMoneyHeld` throws `MONEY_HELD_UNAVAILABLE` once the anchor's age reaches `closed_trades.hot_retention_days` (`guardrail-settings.ts:204-207`), 365 today; anchor v6 cannot age out inside any planned window. A retention cut inside the window stops sizing; r14 names it.
- **`MONEY_HELD` is in `out.log` only** (read 2026-12-06 23:11Z: 996 matching lines in `out.log`, whose first line is 2026-12-06 19:02:14Z, and 0 in `error.log`; latest line 23:10:58Z reads `anchorVersion=6 … straddlers=13 straddleEntryCost=332.17 realizedPnl=-129.68 closes=313 moneyHeld=1026.60`). The live out stream reaches hours, its archives days; OBJ-6's PROOF reads it at the r14 commit, and C3's pair is what makes the evidence durable.

---

## 6. AUDIT AIDS RUN

**N/A — no application code is touched.** The batch adds one governance document (proposal r14), a committed incumbent receipt, a ledger append, and read-only analysis scripts under `scripts/analysis/`. The eight blind-spot classes:

1. **Two value lists agreeing** — N/A: no enum or list is added or changed in code. (r14's own list of Kyle's numbers must match the pack; OBJ-9's PROOF checks that, it is a document check.)
2. **Literal copies of a list** — N/A: none created. The dollar-figure grep in OBJ-6's PROOF is the analogue for documents.
3. **Properties and fields** — N/A: no schema, type or field change.
4. **Sibling producers** — N/A for code. The writer census (§2) is the analogue: four callers of the one anchor writer, one of them automatic.
5. **What a site MEANS** — N/A for code; applied to the data instead: `closed_trades.trade_mode` is `'TARGET'`, not the mode, so every query filters `mode='paper'`; `closed_at IS NOT NULL` because rows are written at open.
6. **Error paths** — N/A for code. The one error path the standard depends on, `MONEY_HELD_UNAVAILABLE`, is named in §5.
7. **A library's own behaviour** — N/A: the bootstrap uses a seeded resampler written in the script; no new dependency.
8. **Files outside the TS programs (`scripts/`)** — **this batch adds files here**: `scripts/analysis/paper_standard/` (SQL read through `dt-sql`, and a Python bootstrap and period scorecard). They are outside `tsc` and the test suite, so CI does not grade them; their check is OBJ-8's positive control (they must reproduce the §5 numbers) and Langston's Step-4 read.

**DEPLOY_WINDOWS:** no row. Verification reads no staging observation window (the control windows are historical).

---

## 7. Implementation plan — each item back-referenced

| # | deliverable | from | proof |
|---|---|---|---|
| P1 | `PAPER_STANDARD_PROPOSAL.md` r14: the r12→r4 mapping table (every r12 S1-S6 kept/replaced/dropped) | OBJ-1, scope §0 | OBJ-1 |
| P2 | Incumbent receipt `Claude Comms and Packages/Scope Files/B_PAPER_STANDARD_INCUMBENT_RECEIPT.md`, **frozen half only (r5)**: read by `dt-sql` (`guardrails_v2` percentages, `module_constants calibration_epoch`, deploy record sha, cost basis, open-position treatment, session calendar, the anchor version in force), committed before the window anchor. **No starting capital in it** — that is read at the window anchor into P5 | OBJ-2, §5 | OBJ-2 |
| P3 | r14 §downside, §evidence-tier, §revert | OBJ-3 | OBJ-3 |
| P4 | r14 per-class floors restated from measured rates, expected calendar spans, date-reservation owner (CC-C), trigger (row 100 Step 1 opens) and record | OBJ-4 | OBJ-4 |
| P5 | r14 §registration ledger (survivor freeze, variant and look counting, fresh dates on retune, linked outcomes) **and (r5) the starting-capital entry**: `getMoneyHeld` at the window-anchor instant, its three terms, the instant and the read time; S4's dollar limit and X's denominator derive from it | OBJ-5, OBJ-2 | OBJ-5 |
| P6 | r14 OBJ-6 rewrite in % of trade size; S4 = drawdown on the starting capital read at the window anchor **and** no kill-switch trip; HOLD carried; the anchor-event void rule with C1's criterion; carve-out both forms PENDING KYLE | OBJ-6, §C1, §C4 | OBJ-6 grep + reads |
| P7 | `#1080` am.2 append-only PENDING KYLE line, **same commit as P6** | §C4 | OBJ-6 (proposal and am.2 agree) |
| P8 | PM note: KD-186 r4:142 "$820" wording and `#1171`'s "fired once" (twice: v4, v6), append-only corrections by their owners | OBJ-6 point 6, §2 | PM receipt |
| P9 | r14 study record (`STUDY_FRAMEWORK.md` §1-§4 fields) | OBJ-7 | OBJ-7 |
| P10 | `scripts/analysis/paper_standard/`: S5 query, bootstrap, r4 period scorecard; dry-run on the pinned window | OBJ-8, §5 | reproduces 103/−5.74 and 41/−28.43 |
| P11 | Kyle's decision pack (r12 §4 + r4 numbers + X + the two r4 plain lines) | OBJ-9, §C1, §C4 | OBJ-9 |
| P12 | Row 8 / row 156 boundary table, mirrored into row 156's scope r2 | OBJ-10 | OBJ-10 |
| P13 | Step 10: dated content line beside System Manual 4388 and System Impact Map 143/863 (a re-anchor moves paper size via `getMoneyHeld`) | §3 silence | Step-10 ledger |

**Order:** P2 first (the receipt's frozen half must predate everything it freezes; its capital is read later, at the window anchor, into P5's ledger), then P10 (the control proves the tools), then P1/P3-P6/P9 with P7 in P6's commit, then P11/P12, then P8. Step 4 reviews r14, the receipt, the scripts and the am.2 line at the graded ref.

---

## 8. In plain words

Before writing the new paper standard, this audit checked what the trading system actually sizes from today, and found one thing the standard must handle: when the paper balance is automatically re-set to match the real Kraken balance, trade size changes a lot — the November re-set roughly doubled it — and nothing currently records by how much. The starting money the test is measured against is now taken on the day the test window opens, not today, so it cannot go stale while the window waits its turn. So the standard will say a re-set during the test window cancels the window, and Kyle chooses whether to switch the automatic re-set off for the window. Everything else matched the records once two old line references and one test window were corrected; next the new standard and its tools get written and sent to Langston.
