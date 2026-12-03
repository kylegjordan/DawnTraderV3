# B-SYMBOL-CLASS-IDENTITY — STEP 7 VERIFICATION PLAN (P16)

**Batch:** `B-SYMBOL-CLASS-IDENTITY` · sprint row 19 · `#1024` · owner CC-A (OLD Claude) · change-class: architecture
**Status:** **RUN — STEP 7 RESULTS RECORDED 2026-12-03 (CC-A), against the deployed re-cut `a885776ab`.** The plan text above each result is unchanged from its pre-registered form; where the run showed the plan was wrong, the amendment is written beside it and labelled **STEP-7 AMENDMENT** (T-8, D-2, D-4). Nothing in a plan cell was rewritten after the data arrived.
**Amended at Step 4, before the G5c dispatch and before any deploy (2026-12-02):** §1 B-2 re-read and B-7 added · §3 C-6 · §5 T-3 counter scope · §6 D-6, G4 obligation (6), pre-registered here · §8 the deploy-instant read · §9 alert `3b286502`. Change list, G5c row.
**Amended again at G5c, still before any deploy (2026-12-02; Langston PROCEED, Discord `1577783140842475755`):** D-6 amendment 1 (what n = 0 does NOT show) · amendment 2 (two preconditions on the n read) · amendment 3 (`n / sampleSize`, never `n/500`, and a short `sampleSize` is its own finding) · the universe fenced at the deploy instant and the read · the live fee anchor · the `atDefaultSpread` check · §5 T-8 and §6 D-7 for the price-tick-health fold-in (`5a4f0ef62`).
**Written against:** `origin/migration/aws-supabase` at `c5492cb73f147315c4a7fd2b83e839bc837dbe7d` (P15b). The deploy sha will be the Step-4-cleared head, stated here when it exists. **Deployed:** the route-(b) re-cut `a885776ab70e071a0a35eaae00fe4f5d01f1190e` (row 19 alone on the serving sha `0c090c5cf`; Step 4 PROCEED on the re-cut, Discord `1577945991326335079`), placed on the review branch by the `-s ours` merge `b5ac12100`.
**Inputs:** scope `B_SYMBOL_CLASS_IDENTITY_SCOPE.md` (r2) OBJ-6 and OBJ-7 · pre-audit `B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md` §9 row P16 (*"Step 7: Open Trades in Claude-in-Chrome; `dt-sql` constraint readback; warm-up window stated, not measured through"*) · Langston PROCEED, Discord `1577448966398943294` · `DEPLOY_WINDOWS.jsonl` row 73 (this batch's window).
**Skill:** `.claude/skills/workflow-07-verify-cc/SKILL.md` — UI in **Claude-in-Chrome only**, never the in-app pane; verify on the tabs the batch touched, never the landing dashboard.

| field | value |
|---|---|
| deployed sha | **`a885776ab70e071a0a35eaae00fe4f5d01f1190e`** |
| rollback sha | *(re-read `/home/deploy/dawntrader-deploy.record` immediately before deploy; at 2026-12-02T04:16Z it read `8f97c294ed705fab920245762183632eec7bad71`, row 18's R3)* — **re-read before the deploy: `0c090c5cf1e37e98d81fab43c0875f77bebdc6d7`** (the serving sha the re-cut sits on) |
| CI on the deployed sha, per job | *(TypeScript Check · Test Suite · Build · Docker Build — each `success`; `cancelled` is not green)* — **all four `success`, read per job from the check-runs of `a885776ab`** |
| `dt-deploy` record | *(`deployed_at`, `migrate_ran_at`, `restart_time`, `in_window`)* — **`deployed_at` 2026-12-03T07:39:28Z · `migrate_ran_at` 07:39:13Z · `migrate_ms` 861 · `restart_time` 721 · `deployed_by_claimed` cc-a · `in_window`: B-COST-ENV-CAPTURE (cc-c), B-RTB-PROMOTION-RETRY-STORM (cc-b), B-SYMBOL-CLASS-IDENTITY (cc-a), B-VTS-REST-DEADLINE (codex-c), B-XSTOCK-BAR-AVAILABILITY (cc-c)** |

---

## 0. GATES — ALL FIVE, OR NO DEPLOY

1. **Row 18 (`B-UNIVERSE-REFRESH-ACTS`) is CLOSED** and **P10 is RELEASED** (scope header; Langston PROCEED condition). Birth Cap was released 2026-12-01 (Discord `1577408837445484578`); P10 was still held at writing.
2. **Step 4 cleared at the ref** and **CI 4/4 green** on that exact sha.
3. **One deploy carries everything** — OBJ-3 (the re-keyed caches) and OBJ-6 (the open-position key) ride the same sha. OBJ-6 never goes ahead of OBJ-3 (scope OBJ-6: *"a second open on a shared ticker before the caches are split would put two instruments on one price row"*).
4. **Time:** not 14:30–21:00Z; not 05:25–05:45Z.
5. **Deploy windows:** read the register at the ref; name every open row with `--in-window`; for any restart-sensitive open row, clear the restart with its owner first. This batch's own row 73 is named.

---

## 1. BEFORE THE DEPLOY — BASELINES (same instruments as after)

| # | read | command | baseline (at writing, NOT the deploy-time value) |
|---|---|---|---|
| B-1 | cutover read | `ssh root@188.245.193.8 'python3 -' < scripts/symbol-class-cutover-read.py` | `COUNT \| host=dawntrader-staging ids=4798 family_rows_resolved=802 family_rows_open=0 flagged=0` |
| B-2 | regime-phase store key count and shape | count keys and keys containing `\|` in `/home/deploy/dawntrader/data/regime-phase-store.json`; also count entries older than 24 h | 2026-12-02T04:13Z: 748 keys, 0 containing `\|`. Langston (G4, 14:08Z): 703 keys, 68,898 B. Re-read ~15:35Z: **703 keys, 0 containing `\|`, 68,803 B** |
| B-3 | open positions | `dt-sql -c "select mode, asset_class, count(*) from active_open_positions group by 1,2 order by 1,2"` | *(at deploy)* |
| B-4 | constraint set | `dt-sql -c "select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.active_open_positions'::regclass and contype in ('u','p') order by 1"` | expected: the primary key plus `unique_symbol_mode` = `UNIQUE (symbol, mode)` — the migration refuses on anything else |
| B-5 | shared tickers | `dt-sql -c "select symbol, mode, array_agg(distinct asset_class) from active_open_positions group by 1,2 having count(distinct asset_class) > 1"` | expected 0 rows (the old rule makes 2+ impossible) — **this is B-5's own positive control for §3 C-4** |
| B-6 | error-stream position | `wc -l /var/log/dawntrader/error.log` and its first timestamp, so every after-count is a range, not the whole day | 04:14Z: 213531 lines from 00:01:39 |
| B-7 | crypto friction sample (D-6) | save `dt-api GET /api/diagnostics/amr/audit-dump` to a file (crypto `byClass.crypto_spot.friction`: `result.score`, `result.sampleSize`, `samples[]`); `dt-api GET /api/diagnostics/tec/costs-summary` (`symbolCount`); `dt-sql --csv -c "select symbol from xstock_spot_universe where is_delisted=false order by symbol"`; then `npx tsx scripts/symbol-class-friction-sample-read.ts <dump> <universe.csv>` | ~15:25Z: score **53**, sampleSize **500**, cost cache **1,424** entries (1,432 at ~15:35Z), universe 474; instrument `n = 0` of 500, 0 at the default spread. **`n = 0` here is the positive control, not a measurement** — the old sample is chosen by the old predicate, so it must pass it |

⚠️ **B-2 sets the expected `KEY_MIGRATION` drop count:** roughly the key count at deploy, minus entries older than 24 h (those expire instead of being dropped). The 04:13Z figure is not that number; re-read it immediately before the deploy.
★ **Every key is bare (0 of 703 contain `|`), so the store cold-starts IN FULL, not in part:** Langston's G4 read counted 703 of 703 as `legacyDropped`. §4's "drops its legacy bare-symbol entries" therefore means every entry, and every symbol reads cold-start neutral until the OHLC back-fill (§11).

---

## 2. THE DEPLOY

```
ssh root@188.245.193.8 "su - deploy -c 'dt-deploy <40-char-sha> --by cc-a --in-window <every open row>'"
```
`dt-deploy` builds, runs `db:migrate` (which applies `2026-12-02-b-symbol-class-identity-open-positions-key.sql` from the MANIFEST), restarts, and asserts sha identity and ENGINE RESUMED before writing the record. **The rollback file is NOT in the MANIFEST** (`MANIFEST.txt:17` forbids rollback entries) and is never applied by the deploy.

**The gap between migrate and restart.** For about a second (Nov 28: `migrate_ms=782`) the OLD code runs against the NEW rule. The old catch still accepts the new rule's error through its bare `'duplicate key'` arm and reads the winner by (symbol, mode), so a same-class race behaves as before. What the old code could do is open a coin and an xStock on one ticker in that second, before the caches split. **C-4 below checks for exactly that; it is a check, not an assumption.**
The same second is also B-2's and B-3's window (Langston G1 call 7): the OLD close guard treats a same-ticker coin as an xStock left open, and the OLD trade-mode sync writes by ticker. Both need a same-ticker pair to exist while the old code runs, and under the old rule no such pair could exist before the migration, so **both windows are empty unless C-4(a) finds a pair.** Their effects can outlast the second, though: a refused close leaves the xStock open, and a wrongly written trade mode stays on the row until the next mode change. C-4(b) and C-4(c) read those two after-effects for any pair C-4(a) finds.

---

## 3. IMMEDIATELY AFTER (0–10 minutes) — SCHEMA AND IDENTITY

| # | check | pass condition | result |
|---|---|---|---|
| C-1 | `dt-deploy` record + ENGINE RESUMED | record names the deployed sha; `migrate_ran_at` present | **PASS.** Record names `a885776ab…`, `migrate_ran_at` 07:39:13Z; ENGINE RESUMED at `out.log:637082` (07:39:23) |
| C-2 | **constraint readback (OBJ-6)** — B-4's query | exactly the primary key plus `unique_symbol_class_mode` = `UNIQUE (symbol, asset_class, mode)`; `unique_symbol_mode` gone | **PASS** (read 08:16:04Z): exactly two rows — `paper_sim_open_positions_pkey PRIMARY KEY (id)` and `unique_symbol_class_mode UNIQUE (symbol, asset_class, mode)`; `unique_symbol_mode` absent from the same read |
| C-3 | ledger row | `dt-sql -c "select name, applied_at from _migrations where name like '2026-12-02-b-symbol-class-identity%'"` → exactly the forward file, never the rollback | **PASS.** One row, the forward file, `applied_at` 2026-12-03 07:39:14.666323+00; no rollback row. Control: the same table returns 231 rows unfiltered, so the filter, not an empty read, produced the one |
| C-4(a) | no cross-class pair opened in the migrate→restart gap | B-5's query; any row with `opened_at` between `migrate_ran_at` and the restart is a finding. Rows opened after the restart are the new rule working, not a finding. **None found ⇒ C-4(b) and C-4(c) are empty by construction; record that and skip them.** | **PASS — 0 rows.** Not an empty-instrument zero: the latest paper opens before the read were a crypto position on 11-27 and an xStock at 2026-12-03 06:22:54, both before `migrate_ran_at`, so nothing opened in the gap at all. **C-4(b) and C-4(c) are empty by construction and were not run.** |
| C-4(b) | B-2's window — no xStock close refused by a same-ticker coin | for each pair C-4(a) finds: the xStock's paper trade is either closed in `closed_trades` or its position is still open with no exit attempted in the gap. An exit attempted in the gap that left the position open (`left_open` from `closePaperXstockTrade`, `active-engine-service.ts:547`) is a finding: the next post-restart exit must book it under B-2's guard. | **Not run — empty by construction** (C-4(a) = 0 pairs) |
| C-4(c) | B-3's window — no trade mode written across classes | for each pair C-4(a) finds: `select id, symbol, asset_class, trade_mode from active_open_positions where symbol = <ticker> and mode = 'paper'`; each row's `trade_mode` must match its own TEC state. The evidence is in `out.log` (these are `console.log` lines, not `error.log`): a `[9.2][MODE_SYNC] <ticker>` line inside the gap (it names the ticker only, `trailing-exit-controller.ts:679`) set against the `[9.2][LADDER]` / `[9.2][MODE]` lines that carry `tradeId=` (`:1234`, `:1242`) — a sync in the gap whose `tradeId` is the other class's row means the old code wrote across classes. No `MODE_SYNC` line for the ticker in the gap ⇒ nothing was written. A row carrying the other class's mode is a finding. **Residual, stated:** the pre-existing VTS-id arm B-3 also closes (`291eb98a2`, path-traced, never observed) is not windowed and not detectable here — a mode written before the deploy looks like any other; the fix stops new writes only. | **Not run — empty by construction** (C-4(a) = 0 pairs); the stated residual stands |
| C-5 | row count | B-3's query: the migration changes no data (unit K-6 pins no `UPDATE`/`DELETE`/`INSERT`), so the counts match B-3 except for opens and closes the engine made in between, which the closed-trades table accounts for | **PASS.** paper crypto 2, paper xStock 14 — identical to B-3 read at 07:18:36Z (the deploy-instant baseline) |
| C-6 | KEY_MIGRATION fired once | `grep -c 'regimePhaseStore\]\[KEY_MIGRATION' /var/log/dawntrader/error.log` over the post-restart range = 1 (or 0 if the store held no bare keys); dropped N ≈ B-2's expectation — with every key bare, N ≈ the whole store less expired entries (703 at the ~15:35Z re-read) | **PASS.** Exactly 1 line, `error.log:367895` at 07:39:18: *"dropped 642 legacy bare-symbol entries"*. Expectation from B-2 re-read at 07:18Z: 641 keys, 0 containing `\|`, 62,991 B; the one-key difference is the store's ~15-s writer between the read and the restart |

---

## 4. THE WARM-UP WINDOW — STATED, NOT MEASURED THROUGH

The restart empties, by design, everything this batch re-keyed in memory: the unified and adapter price caches, the MCE context cache, the micro-execution maps, the volume and cost caches, and the feed subscription intents. The regime-phase store keeps its classed entries on disk but drops its legacy bare-symbol entries (C-6); those symbols read cold-start neutral until they back-fill from OHLC.

**Window: the first 30 minutes after ENGINE RESUMED, and at least until one full RTB refresh has logged `priced=` for both modes and one MCE cycle has completed.** No price, regime-freshness, `priced=` or tripwire RATE is read inside it. **A reading that is cold inside the window is not a failure.** Counts that must be zero from the first second (C-2, C-3, C-4, STAMP_MISSING, KEY_UNMATCHED) are read throughout.

**RESULT (2026-12-03):** ENGINE RESUMED 07:39:23 (`out.log:637082`), so the window ran **07:39:23 → 08:09:23**. Every rate below (D-1, D-6, T-1..T-8 counts) was read after 08:09:23; the zero-from-the-first-second counts were read across the whole range.

---

## 5. AFTER THE WINDOW — ERROR-STREAM TRIPWIRES, EACH WITH ITS CONTROL

All lines are `console.warn`/`console.error`, so they land in `/var/log/dawntrader/error.log` (line form `2026-12-02 00:01:39 +00:00: [tag] ...`). **Read the range from the restart onward (B-6). To read a past date D, open the archive named D+1** (`error__<D+1>`); the file named for the date holds the day before.

**Positive control, run first on the same range with the same grep shape:** `[3n.q7]` (79,813 lines on 2026-12-02 by 04:14Z) and `[P19-B8.5e]` (51,515). If the control returns 0 the instrument is broken and every zero below is void.

**RESULT — range and control (read 2026-12-03 ~08:16Z):** `error.log` lines **367895–389510** (07:39:18 → 08:15:47; the range opens on the C-6 boot line, the first line this process wrote). Controls on that range with the same grep shape: `[3n.q7]` **9,913** lines, `[P19-B8.5e]` **4,261**; extra control `[B79.0f][COLLISION_RESOLVE]` **222**. The instrument speaks, so the zeros below count.

| # | tag (where) | meaning | expected | result |
|---|---|---|---|---|
| T-1 | `[VENUE_QUIET][KEY_UNMATCHED]` (`venue-quiet-alerting.ts:451`) | an alert key the sweep cannot parse — a hand-built or unclassed key | **0** | **PASS — 0** (fence-proven only, §8) |
| T-2 | `[regimePhaseStore][KEY_MIGRATION]` (`regime-phase.ts:227`) | one-time boot drop of legacy keys | exactly once per process start (C-6) | **PASS — 1** (`error.log:367895`, 07:39:18) |
| T-3 | `[MicroLoop:<mode>][KEY_REFUSED]` (`micro-execution-service.ts:182,304`) | a micro-execution input with no usable class | **0**; also read `getStatus().keyRefusals`. **That counter, like `refusalCount`, is per-process module state: it counts this one process since its boot, never a fleet figure.** The refusal branch is fence-proven only (both sources are `NOT NULL` and hold valid classes), so a zero here says nothing about whether the branch works | **PASS — 0 lines.** `getStatus().keyRefusals` **not read**: no route exposes the micro-execution status to the crew read path at the ref (the reader-or-delete item at Step 10) |
| T-4 | `[B-SYMBOL-CLASS-IDENTITY][VOLUME][REFUSED]` (`market-volume-cache.ts:92`) | volume asked for a class it does not hold | non-zero for xStock symbols is the **declared** P9 change (§6); any **crypto** symbol here is a finding | **0 lines, crypto or xStock.** No crypto line, so no finding. The xStock half was not exercised: no xStock position opened after the deploy in the range (C-4), so the declared P9 refusal had no caller to observe; D-2 records what the surface shows |
| T-5 | `[B-SYMBOL-CLASS-IDENTITY][COST-CACHE][REFUSED]` (`cost-cache.ts:81`) | the crypto cost cache asked for a non-crypto class | **0** after P10 (xStock telemetry no longer calls it); any line names the caller to trace | **PASS — 0** |
| T-6 | `STAMP_MISSING` (any of: `expectancy.ts:577`, `signal_quality_evaluator.ts:417`, `ready_to_buy_service.ts:722,1033,1804,2262`, `routes.ts:11928`, `active-execution-engine.ts:911`) | a row reached a converted site with no class stamp | **0** — any line names a writer that does not stamp, which is a finding under the bug-investigation skill, not a rollback trigger on its own | **PASS — 0** |
| T-7 | critical system alert `close-record-unresolved-*` | a close found no single matching trade record | **0 new** after the restart | **PASS — 0 new** |
| T-8 | `[B-SYMBOL-CLASS-IDENTITY][WS-INTENT][REFUSED] op=tick_health class="xstock_spot"` (`kraken-websocket-adapter.ts:3598`, deduped on `op\|class` at `:3596`) | the price-tick-health provider handed the crypto feed an xStock position; it is split off, not checked (D-7) | **exactly 1 per process start** while any xStock paper position is open, **and** `getIntentClassRefusalCount()` non-zero and rising (~1 per open xStock position per 60 s tick). **A positive observation, not a zero.** 0 lines with xStock positions open ⇒ the split did not run: a finding. 2+ in one process ⇒ the dedupe is broken: a finding. No xStock position open all window ⇒ say so; the case rests on the compiler fence | **STEP-7 AMENDMENT — 0 lines, and the plan's expectation was wrong, not the code under test.** See the amendment below the table |

**T-8 — STEP-7 AMENDMENT (the plan cell above is left as written; this replaces its expectation).** 14 xStock paper positions were open all window and `op=tick_health` produced **0** lines. That is not the split failing: **the price-tick health log never starts after a restart.**
- `startPriceTickHealthLogging` (`kraken-websocket-adapter.ts:2348` @`a885776ab`) has ONE caller, `active-engine-service.ts:887`, inside `startActiveEngine` (`:682-1060`) — the manual-start path.
- The boot path is `resumeActiveEngines` (`:1550`, called from `server/index.ts:532`): it builds the paper manager, starts it and sets the trading mode, and never calls the tick-health start.
- **Not introduced by this batch:** the same single caller sits at `0c090c5cf:active-engine-service.ts:850` (the parent) and at the shared head (`:956`).
- **Same instrument on the out stream:** `PRICE_TICK_HEALTH` **0** lines since the restart, against **1** "resumed" line — the log is silent, not misfiled.
- **Positive control for the dedupe the T-8 line uses:** the same `[WS-INTENT][REFUSED]` warn fired exactly once each for `op=startup_pairs_audit` (`error.log:367934`) and `op=startup_unmappable` (`error.log:367955`), both `class="xstock_spot"`, symbol `NET/USD`. So the split-and-warn-once path runs and dedupes on `op|class` in this process; only the `tick_health` operation has no caller after a boot.
- **So T-8 / the tick_health half of D-7 rest on the compiler fence and the unit test `b-symbol-class-identity-feed-carried-brand.test.ts`**, as the plan's own fallback line provides. `getIntentClassRefusalCount()` has no reader outside the adapter (Step-10 reader-or-delete item) and was not read.
- The gap itself is filed as `RUNNING_ISSUES` **#1270** (disposition there; it is observability only and pre-dates this batch).

---

## 6. THE DECLARED BEHAVIOUR CHANGES — EACH SEEN, NOT ASSUMED

| # | change (piece) | what to see | result |
|---|---|---|---|
| D-1 | P6b — the RTB refresh reads prices under each signal's persisted class; `priced=` and liveness count instrument keys | `[A4.R10R-3][RTBRefresh] ... priced=N` (`rtb-refresh-service.ts:536`) for both modes; N ≤ signals and not stuck at 0 after the window. Compare against the same line in the hour before the deploy (same instrument, before and after). | **PASS on the criterion, with the level stated.** Before (06:39–07:39): 149 lines, 2,486 signals, **88 priced (3.5%)**, 85 lines at `priced=0`. After (08:09:23 → read): 28 lines, 471 signals, **13 priced (2.8%)**, 18 lines at 0. Priced is non-zero and ≤ signals after the window. **The low share was there before the deploy** at the same instrument, so it is not this batch's change; the 3.5% → 2.8% difference is over 28 lines and is not read as a shift. **STEP-8 NARROWING (Langston, Discord `1577967455026942045`): PASS for PAPER only.** The criterion says "for both modes", but live mode emits only `[RTBRefresh][SKIP] mode=live (no signals)` (368 lines on the day, zero `priced=` lines), so the live half cannot be satisfied by construction. His extension to 08:33 reads 97 / 1,607 / 49 = 3.0% |
| D-2 | P9 — xStock volume is refused and reads as 0 / "Very Low" | T-4 lines name xStock symbols only; the Ready to Buy tab shows xStock volume as Very Low, crypto volume as before | **STEP-7 AMENDMENT.** The tab does not show "Very Low" for xStocks, by design: it shows "—", because xStocks are absent from the FX5 pool that supplies that column (`#561`; `active-filter-pool.ts:674-701`). Read: Ready to Buy **130 of 130** xStock rows "—", Open Trades **14 of 14** xStock rows "—"; crypto rows show volumes (e.g. 303,781 and 273,358, matching Open Trades). **"Very Low" lives in the stored record:** all 14 pre-deploy xStock opens carry `volume_24h` **0**. T-4 had no xStock caller in the window (no xStock opened). **STEP-8 NARROWING (Langston): the 14-of-14 "—" reading does NOT test P9.** P9 changes the answer only on a ticker that is also a live `crypto_spot` pair, and none of the 14 open xStock tickers is one today (control: 122 distinct crypto bases scanned), so they read "—" before the change too. **P9 is unexercised live; it rests on its unit tests.** Five tickers that would test it exist today (A, ADI, CAT, CVX, ES), none on an open position |
| D-3 | P10 — xStock telemetry no longer touches the crypto cost cache | T-5 = 0 | **PASS — T-5 = 0**, with an xStock telemetry pass inside the range (D-6 precondition 2) |
| D-4 | P7 — XBT and BTC share one MCE cache entry | one context line per cycle for BTC, none for a separate XBT entry | **STEP-7 AMENDMENT — carried at the code and by the tests, not by a log line; the log observation was not taken.** The MCE cache key is `assetSymbolKey(assetClass, symbol)` (`market-context-engine.ts:1244` @`a885776ab`), which normalises XBT→BTC (`asset-symbol-key.test.ts:27-28`); the shared-entry case is asserted in `server/tests/unit/b79-0n-mce-cache-isolation.test.ts:48-53` @`a885776ab` (an XBT/USD seed is read back under BTC/USD; cite corrected at Step 8 from `:50-57`, which straddled two tests). **STEP-8 NARROWING (Langston): the log reading had no chance to fire, not merely a skipped read.** 188 `BTC/USD` MCE lines on the day and 0 naming XBT; 44 of 47 apparent `XBT/USD` hits are AIXBT/USD, a different token. The parent keyed raw `${symbol}:${assetClass}` at `:1241`, so the change is real and the code + test carry it |
| D-5 | P13 — the crypto feed's subscription intent is class-safe | an xStock open or close does not subscribe or release a crypto reason: after an xStock position closes on a ticker a coin also holds, the coin's price keeps updating | (if no such pair occurs: unit `b-symbol-class-identity-p13-feed-intent.test.ts` carries it) — **RESULT: no such pair occurred (no xStock close in the window, no shared ticker open in both classes, §7.4); carried by that unit test** |
| D-6 | P10 — the crypto friction sample is chosen by the entry's class, not by the resolver (G4 obligation (6)) | B-7's reads repeated after the window and after both preconditions hold, with the universe captured at the deploy instant AND at the read; pre-registered below | **PASS — n = 0.** Result block below the pre-registration |
| D-7 | the price-tick-health fold-in (`5a4f0ef62`) — the crypto feed's health log checks only the open positions it carries | T-8: one `op=tick_health class="xstock_spot"` line per process and a non-zero refusal count; the `[index] ... on this feed … other class not checked` start-up line (`server/index.ts:1106`) present once | **Start-up half PASS:** present once, `out.log:639979`, *"other class not checked: 14"* (the 14 open xStocks). **tick_health half: see the T-8 amendment** — the log does not start on a boot, so it rests on the fence and `b-symbol-class-identity-feed-carried-brand.test.ts` |

### D-6 — PRE-REGISTRATION (written before any deploy; a restatement after the restart is not a pre-registration)

**What changes.** `server/services/market-indicators.ts`: the crypto friction sample was `getAllCachedSymbols().filter(s => safeResolveAssetClass(s, 'kraken') === 'crypto_spot').slice(0, 500)` and becomes `getAllCachedEntries().filter(e => e.assetClass === 'crypto_spot').slice(0, 500)`. Both skip entries with a negative spread. The xStock friction is store-sourced and not touched.

**Three corrections to the premise G4 handed over, each measured at ~15:25Z with the old code running:**
1. **The sample cannot become the whole cache.** `.slice(0, 500)` caps the entries sampled (returned as `symbolCount`) and the cache holds 1,424–1,432 entries. **Sample size does not discriminate P10, so it is not the measure of P10.** But it is not 500 by construction: `sampleSize` (`market-indicators.ts:379`) is the post-filter `count` — entries in the 500 with `metrics.spread >= 0` — and it read 500 at 15:25Z as an observation only. **A `sampleSize` materially below min(`symbolCount`, 500) is its own finding** (negative or missing spreads in the crypto cache, which the code comment above the loop has seen before), and nothing else in this plan reads it.
2. **What the old predicate rejects is chiefly cached tickers that resolve to `xstock_spot`, not unclassifiable spellings.** A spelling the resolver cannot classify logs `[B69][CLASSIFY_FALLTHROUGH]` (`shared/asset-classes.ts`, `safeResolveAssetClass`); the old predicate classified every cached symbol on every recalculation (about every 15 s), and the count is **0** in the current `error.log` and in its one archive (`error__2026-12-02_00-01-35.log`). **Positive control:** the same resolver's sibling `console.warn`, `[B79.0f][COLLISION_RESOLVE]`, has **114,657** lines in `error.log` and **0** in `out.log`, so a fall-through would have been in the stream read.
3. **The restart confounds a raw before/after score.** It empties the cache, which refills in a new insertion order, so the first 500 are different entries for a reason unrelated to P10. **The clean measure is `n`: entries in the post-deploy sample that the OLD predicate rejects**, read by `scripts/symbol-class-friction-sample-read.ts`. Its share is **n / sampleSize** (the instrument's `samples.length`), never n/500.

**What n = 0 does NOT show (amendment 1).** For the population n measures, P10 is the risk, not the fix: an xStock ticker stored under `'crypto_spot'` was rejected by the old predicate and is admitted by the new one. P10's safety there rests on D-3 removing the writer and the restart emptying the cache. The exclusion P10 exists to make — an entry stored `xstock_spot` on a collision ticker, admitted by the old predicate and rejected by the new — **cannot be seen in this dump** (xStock friction is store-sourced). **So D-6 is evidence that P10 introduced no cross-class read, never that it removed one.** It may not be cited for the stronger claim at Step 11.

**Preconditions of the n read (amendment 2) — both must hold, or the read is not taken:**
- **the cache has refilled:** `symbolCount` near 1,424–1,432 in `costs-summary`, and `sampleSize` at its ceiling;
- **at least one full xStock telemetry pass has run since the restart:** a `[11.4C.3-B][Telemetry] getRankedPairs(` line in `out.log` after ENGINE RESUMED (`telemetry-aggregator.ts:1392`; this is the path that seeded xStock tickers into the cost cache before P10, `:1357`). If none has run, open the page that calls it before reading.
A read taken before both hold returns n = 0 by construction and cannot be told apart from the predicted result.

**The universe is fenced at the deploy instant (Langston point 3).** A ticker delisted between the deploy and the read leaves `xstock_spot_universe`, so the old predicate reads it as crypto and does not reject it, which under-counts n toward the predicted 0. Capture the universe query from B-7 immediately before the deploy and again at the read; **if they differ, run the instrument against their union** and report n from it.

**The instrument, proven both ways on the pre-deploy dump:** crypto sample **0 of 500** rejected (it reproduces the live predicate); xStock sample **347 of 359** rejected as `xstock_spot`, 12 pass (the collision tickers, which the resolver sends to `crypto_spot`); an empty universe is **REFUSED** (exit 3). The universe is a required input because the resolver's xStock set is filled at runtime: offline it is empty and every xStock ticker would read as crypto.

**NOT MEASURED, stated:** how many of today's 1,424 cached entries are xStock tickers. The only full-cache reader, `GET /api/diagnostics/tec/costs`, is refused to the crew read path, and the 924 unsampled entries cannot be listed. So the pre-deploy population the old predicate was excluding is unknown in size.

**Predictions:**
- **n = 0 in steady state.** P10 also stops the xStock telemetry caller writing into the crypto cost cache (D-3), and the restart empties what is there now, so no xStock ticker should enter the cache after the deploy. **If n > 0, each rejected symbol is a finding: some writer is still seeding an xStock ticker under `'crypto_spot'`.** T-5 cannot catch it, because the cost cache refuses only a non-crypto class, and that writer passes a crypto one.
- **The score.** With n = 0, P10 makes no attributable change; any movement is the refilled sample and the market, and is reported as unattributed. With n > 0 and those entries at the default spread, the score moves **toward the default anchor**: default friction = (0.0010 spread + 0.0005 slippage + fee) × 10,000 / 3, rounded (`server/core/metrics/cost-metrics.ts:133-137`, `computeMarketFriction`; `DEFAULT_SPREAD` and `DEFAULT_SLIPPAGE` at `server/config/exchange-defaults.ts:21-22`). **The fee is a read-site, not a constant:** `getFrictionForAssetClass('crypto_spot').feeRateTaker` (`market-indicators.ts:311`), live from `module_constants` `fee_model`. **Quote the live `crypto_spot` taker at the read and compute the anchor from it**; at 0.008 the anchor is 32. The score moves by about n / sampleSize × (53 − anchor) points (the score is a per-entry average, `:357`, so the interpolation is linear).
- **The at-default count is a gate, not a given.** `atDefaultSpread` is an exact float equality on 0.001. If it reads 0 while n > 0, check the write path before treating the admitted entries as measured; the score arithmetic above applies only to entries at the default.

**PASS:** n is reported with its share. If n = 0, the score delta is reported and labelled unattributed. If n > 0, every rejected symbol is listed with its spread, its writer is traced, and the score movement is checked against n / sampleSize × (53 − anchor), with the live fee quoted. In every case `sampleSize` and `symbolCount` are reported beside n, and both preconditions are recorded as met.
**FAIL:** n > 0 with no writer found, or n > 0 with the score moving away from the anchor. **VOID (not a pass):** n read before both preconditions held.

**D-6 RESULT (2026-12-03) — PASS.**
- **Preconditions, both met before the read:** (1) cache refilled — `symbolCount` **1,435**, `sampleSize` **500** (its ceiling); (2) xStock telemetry passes after ENGINE RESUMED — `getRankedPairs(` at `out.log:640312` (07:39:28, limit=1000, 0 pairs) and `out.log:923560` (07:53:35, limit=100, 1 pair).
- **Universe fence:** `xstock_spot_universe` **474** at the deploy instant (07:18:36Z, with B-1) and **474** at the read — equal, so no union run was needed.
- **The read, 08:10:47Z (after the window):** **n = 0 of sampleSize 500** (0%), `atDefaultSpread` 0. An earlier read at 07:53:52Z, inside the window, also gave 0 of 500 (score 55); it is recorded only as consistent, not as the result.
- **Score:** 55 → **54**, reported as **unattributed** (n = 0, so P10 owns none of it — refilled sample and the market).
- **Live fee:** `crypto_spot` taker **0.008** from `module_constants`, so the default anchor is **32**; with n = 0 the anchor arithmetic does not apply.
- **Amendment 1 limit, carried forward:** this shows P10 introduced no cross-class read; it does not show P10 removed one, and may not be cited for that at Step 11.
- **STEP-8 (Langston re-derived n = 0 himself: 6 of the 500 sample symbols are xStock-universe members, all 6 live `crypto_spot` pairs today, so the old predicate accepts them and none is rejected) — and the residual now has named members, carried as a STEP-10 item:** `A/USD ADI/USD CAT/USD CVX/USD DASH/USD ES/USD` sit in the post-restart sample stamped `crypto_spot`, 5 of them scanned in both classes. Nothing yet shows those six carry the **coin's** cost data rather than the xStock's.
- **STEP-8 dispatch correction:** the Step-8 dispatch named `conrelid='paper_sim_open_positions'::regclass`; that relation does not exist (the table is `active_open_positions`; only its primary key keeps the old name). The B-4 command in §1 is the correct one.


---

## 7. OBJ-7 — THE UI, IN CLAUDE-IN-CHROME

On `https://188.245.193.8.sslip.io` (no login in Claude-in-Chrome):

1. **Paper Trading → Open Trades.** Every row shows a price, not "--", and its class. Cross-check the rows against B-3's query re-run at the same minute (symbol, class, count). Screenshot.
2. **Paper Trading → Closed Trades.** At least one position opened and closed after the restart, with its class. (If none closed inside Step 7, say so; the engine-running check is then the Open Trades refresh plus C-1.)
3. **Paper Trading → Ready to Buy.** Populates for both classes (D-1, D-2). Screenshot.
4. **Shared-ticker pair.** Re-run B-5's query. **If a pair is open in both classes,** both rows on Open Trades show their own class and their own price (a coin at coin scale, an xStock at xStock scale). **If none occurs** — the honest limit the scope names — the report says the case was carried by the tests, by name: integration `b-symbol-class-identity-open-key-db.test.ts` D-2/D-3 (OBJ-6, on a real Postgres in CI) and unit `b-symbol-class-identity-p13-feed-intent.test.ts` (OBJ-4).

The main Dashboard and the AI pages are not read (Kyle 2026-10-19).

**§7 RESULT (2026-12-03, Claude-in-Chrome, no login):**
1. **Open Trades — PASS.** 16 rows: 2 crypto, 14 xStock, each with its class and a price; matches C-5 / B-3 (2 + 14) read the same morning. The volume column reads "—" on all 14 xStock rows by design (D-2 amendment).
2. **Closed Trades — rendered, 2,292 rows (848 crypto, 1,444 xStock), each with its class. No position opened and closed after the restart was observed inside Step 7** (no paper open at all after 06:22:54, C-4(a)); the engine-running check is therefore C-1 plus the Open Trades refresh.
3. **Ready to Buy — PASS.** Populated, 134 signals across both classes (130 xStock rows, volume "—" by design per D-2).
4. **Shared-ticker pair — none open in both classes.** The case is carried by the tests, by name: integration `b-symbol-class-identity-open-key-db.test.ts` D-2/D-3 (OBJ-6, real Postgres in CI) and unit `b-symbol-class-identity-p13-feed-intent.test.ts` (OBJ-4).

---

## 8. AFTER THE FIRST FULL SWEEP — THE CUTOVER READ AGAIN

Re-run B-1. **Pass:** `flagged=0`; any change in `ids` or `family_rows_*` is explained by alerts raised or resolved in between. This is the same instrument as the baseline, before and after.
**The deploy-instant read is mine:** run B-1 again immediately before the deploy and record it beside the result; that, not the 04:13Z baseline, is what this section compares against. **In the same breath, capture B-7's `xstock_spot_universe` query** (D-6's universe fence — the earlier snapshot is the one that cannot hide a finding) and record its rows, count and read time beside B-1. For scale, Langston's G5a re-derivation at 14:55Z: **4,829 ids / 803 resolved family rows / 0 not resolved**, all 803 in the old bare-ticker shape, three families (price-skip 728, book-state-hollow 74, close-refused 1). **The `unclassed` key, the REFUSED warn and `KEY_UNMATCHED` are fence-proven only:** both sources are `NOT NULL` and hold valid classes, so no silence on them is evidence.

**§8 RESULT — PASS.** Deploy-instant B-1 (07:18:36Z): ids **4,868**, resolved family rows **803**, open **0**, flagged **0**; `xstock_spot_universe` **474** captured in the same breath. After the first full sweep: ids **4,874** (+6, alerts raised in between), resolved **803** (unchanged), flagged **0**. Universe at the read: **474**.

---

## 9. THE DATABASE MAP

`docs/database-map` records the constraint by name, so it is stale from the moment C-2 passes. Refresh per `scripts/db-map/OPERATIONS.md`: commit source as `R`, generate from `R`, commit only the generated artifact allowlist as child `C`, run `verify.mjs --artifact-ref C`. Never copy a private receipt in as the baseline. This rides Step 10.
**The regeneration must also clear database-map alert `3b286502`.** Read it cleared by the regenerated map, not resolved by hand.

---

## 10. ROLLBACK — CODE FIRST, SCHEMA BY HAND

1. Deploy the rollback sha by the same path (`dt-deploy <rollback-sha> --by cc-a ...`). The old code accepts the new rule (§2).
2. Only then, by hand: `2026-12-02-b-symbol-class-identity-open-positions-key-rollback.sql`. It **refuses while any (symbol, mode) holds two classes** (unit K-7) — close or resolve those positions first; it never deletes a position. It removes its own `_migrations` row so a later forward deploy re-applies cleanly.
3. Re-run C-2 and C-3: `unique_symbol_mode` back, ledger row gone.

**Triggers:** C-2 or C-3 fails; C-4 finds a gap pair the engine cannot hold; Open Trades shows a price on the wrong scale for its class; the engine does not resume. A STAMP_MISSING line alone is a finding to investigate, not a rollback.

---

## 11. NOT VERIFIABLE UNTIL IT HAPPENS — SCHEDULED, NOT ASSUMED

- **A natural shared-ticker double-open** may not occur during Step 7. The window (`DEPLOY_WINDOWS.jsonl` row 73) stays open through Langston's Step-8 confirmation; if a pair opens inside it, §7 item 4 is read then. The report states which proof carried OBJ-6/OBJ-7.
- **Regime-phase back-fill** of the dropped symbols completes on the OHLC cadence, not inside the window; freshness for those symbols is read after it, not before.

## 12. HONEST LIMITS

- The unit and integration tests prove the code paths; staging proves the deployed process. A clean tripwire table proves only that nothing tripped in the range read, with its control shown.
- `dt-sql` reads through RLS; `active_open_positions` and `_migrations` are not among the 26 tables it reads empty, but any surprising empty result gets that check before it is read as absence.
