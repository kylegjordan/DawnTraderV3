# P19-B-DROUGHT-2 (row 124b) — READ-ONLY AUDIT — PRE-IMPLEMENTATION AUDIT AND IMPLEMENTATION PLAN

**Owner:** CC-C (ANALYST Claude). **Plan row:** `SPRINT_TO_LIVE_PLAN.md` row 124b (KD-207 read-only audit clause). **Registration:** `Claude Comms and Packages/Langston Design Asks/KD-197_ask9_row124b_analyst.md`, amendments 1–11 (am.11 at `c4af70d7d`).
**This document builds nothing and changes no setting.** The batch's own change-class is declared at its Step 1. This audit has no `DEPLOY_WINDOWS` row (am.6).
**STUDY_FRAMEWORK FREEZE: 2026-12-06T11:23Z at ref `2c07b205a80eccba8803e537570294066d8663f4`.** Every `path:line` below is at that ref. Every database figure is staging, `dt-sql` as `dt_reader`. A later read does not amend a figure here; it gets its own dated line.

---

## 0. PREVIOUSLY STATED / NOW

| # | PREVIOUSLY STATED | NOW | REASON |
|---|---|---|---|
| 1 | Plan row 124b: "DI recorded nowhere" | **Crypto DI is recorded:** on 99.2% of RTB pool rows (`rtb_shadow_pool_members.di_at_queue`), and as `di`/`diMin`/`diMax` inside the FX5 pre-filter refusal record. **xStock DI is null by design** ("not computed for this class", am.4). | Measured (registration "Measured today"). |
| 2 | Plan row 124b: "the near-inert 3% spread ceiling" | **The ceiling is per path: 0.5% to 3.0%.** 3.0% is only on the two `strong_trend` crypto rows and on xStock `active_quant`/`vts_pattern`. In 12-05 12:00–13:00Z, 109 of 1,065 crypto `wide_spread` refusals recorded threshold 3; 956 recorded 0.5. | `screener_filters` read 12-05 and 12-06; archive window §6. |
| 3 | Plan row 124b: "`min_depth_usd` NULL everywhere" | **Crypto: NULL on all 28 rows. xStock: 5,000 on `active_pattern`/`active_quant`, 2,000 on `vts_pattern`/`vts_quant`, both modes; NULL on the other 22.** Crypto NULL is registered as a deliberate "no floor" (am.4). | Read 12-06 11:2xZ (§3). |
| 4 | System Manual line 123: "24 rows (12 paths x 2 modes) … no hardcoded fallbacks" | **58 rows (crypto 28, xStock 30), and five resolver sources exist besides the database row (§3.3). One of them binds today: the default filter path, which the SQE's regime-weight gate reads (r2, F1).** | Governance gap; disposition §13 item G1. |
| 5 | System Impact Map lines 596, 1471: "8 rows", line 1498: "24 rows" | **58 rows.** | Same gap, G1. |

---

## 1. THE SIX SOURCES, AND THE CENSUS PER HOP

**Sources read:** (1) code at the ref; (2) the System Impact Map (lines 127, 339–340, 593–612, 1457–1498); (3) the System Manual (lines 122–123, 1335, 2063, 4750–4751, 11257); (4) the history aid (§12); (5) the live database (`screener_filters`, `module_constants`, `signal_eval_archive`, snapshots, `closed_trades`, `active_open_positions`, `rtb_shadow_pool_members`); (6) the registration and its eleven amendments, plus OLD Claude's row-152 scope at `762ab6309`.

**The two maps disagree with code and with each other** (§0 rows 4–5). The System Manual says both "no hardcoded fallbacks" (:123) and "fall back to hardcoded defaults" (:1335). The code has defaults (§3.3). The audit takes code plus database as authority and files the map edits at G1.

**Census, crypto active path (one pair, one 30 s cycle):**

| hop | component | where | writes an archive row? |
|---|---|---|---|
| C1 | **quant lane:** stablecoin exclusion → volume → price → spread → history | `market-scanner.ts:774` loop, `:799-892` (stablecoin `:824`, captures `:867/:874/:881`, history `await` `:889`) | yes on volume/price/spread refusal (`low_volume`, `low_price`, `wide_spread`); **stablecoin and history refusals write nothing** (am.10) |
| C2 | **pattern lane:** stablecoin exclusion → price floor → price ceiling → volume → spread → history | `market-scanner.ts:991` loop, `:991-1060` (stablecoin `:1011`, captures `:1022/:1030/:1038/:1046`, history `await` `:1052`) | yes on price/ceiling/volume/spread refusal (`pattern_low_price`, `pattern_high_price`, `pattern_low_volume`, `pattern_wide_spread`); **stablecoin and history refusals write nothing** |

*(r2, F4: C1/C2 were transposed in r1, and r1 dropped the price-ceiling gate `:1030`. The two lanes are independent loops over the SAME batch, so one pair can be refused in one lane and pass in the other.)*
| C3 | FX5 IMF family gates (LQ, VN, DI, corr) | `fx5-scanner.ts:1273`, `:1342-1344` | yes: `family_imf_*`, `pattern_imf`, with observed + threshold triples |
| C4 | strategy internal | strategies | rows exist only under mode `vts` in the window (§6) |
| C5 | SQE | `signal-orchestrator.ts:1395-1411` | `sqe`, declines only |
| C6 | admitted | `active-execution-engine.ts:7918` (`gate:'admitted'`) | `admitted`, accepted only |
| C7 | RTB price check | `rtb_price`, `rtb_price_shadow` | first hop carrying `signalId`/`rtbQueueId` |
| C8 | open / fill | `closed_trades`, `active_open_positions` | trade records |

`capturePreFilterReject` (declared `signal-eval-archiver.ts:288`) has 11 production call sites: `fx5-scanner.ts:1273, 1342-1344` and `market-scanner.ts:867, 874, 881, 1022, 1030, 1038, 1046`. **All 11 hard-code `crypto_spot`** (am.5). **Definition (r2, Langston gate 1):** a *refusing branch* is a gate refusal that carries a threshold. The population is 15 crypto branches (11 market-scanner + 4 FX5 IMF). It deliberately excludes the non-gate skips — `already_active` (`market-scanner.ts:808`, `:817`) and FX5 `excludedByRouting` (`fx5-scanner.ts:1331`) — which are also uncaptured. **Uncaptured refusing branches: 4** — 2 stablecoin (`:824`, `:1011`) and 2 history (`:889`, `:1052`). So 7 of the 11 market-scanner refusing branches are captured, and all 4 FX5 IMF branches are.

**Census, xStock (one pair, one cycle, `eval-cycle.ts`):**

| hop | component | where | writes an archive row? |
|---|---|---|---|
| X1 | global filter (quant): price, max price, volume, depth, history bars, spread | `xstock_spot/global-filter.ts:109-184`, called `eval-cycle.ts:379` | **no** |
| X2 | pattern filter: same set on the pattern row | `xstock_spot/pattern-filter.ts:180-266`, called `eval-cycle.ts:382` | **no** |
| X3 | family IMF | `eval-cycle.ts:435` → `imf-evaluator.ts` | **no** |
| X4–X8 | strategy internal → SQE → TCL → admitted → RTB price → fill | | yes (§6) |

---

## 2. AUDIT AIDS RUN

- **code-refs** (`scripts/crew-tooling/code-refs.mjs`): `capturePreFilterReject` 20 references in 4 files (11 production, rest tests); `loadXstockFilterConfigs` 2 references (`eval-cycle.ts:145` declaration; `scanner.ts:753` the import, `:761` the one call).
- **census** `--table signal_eval_archive`: no `pgTable` declaration; 52 raw-SQL lines. The writer is raw SQL (`signal-eval-archiver.ts:34`) with ids from the archive-id allocator.
- **history** (§12).
- **What these aids cannot see, quoted from their own output:** raw SQL, string-keyed access, dynamic import, JS/`.mjs`/shell/Python/systemd, and TypeScript outside the tsconfig includes: `scripts/` (about 40 files), `docs/`, `e2e/`, `tests/`, `types/`, `chaplet/`, `diagnostics/`, root configs, `server/legacy`. **A threshold read from one of those places would not appear in §3.** The raw-SQL blind spot was covered by `git grep` at the ref for `screener_filters` and the column names. The others were not covered.

---

## 3. THE INCUMBENT, REGISTERED BY FILTER PATH × CLASS × MODE (KD-184; rider 4)

### 3.1 Crypto (`crypto_spot`), 28 rows: paper and live are identical

| path | min volume (USD) | min price | max spread % | history days | depth | max price |
|---|---|---|---|---|---|---|
| active_trend, active_quant | 500,000 | 0.25 | 0.5 | 30 | NULL | 99,999,999.99 |
| active_breakout | 400,000 | 0.25 | 0.5 | 30 | NULL | " |
| active_oscillator, active_pattern, active_reversal | 250,000 | 0.25 | 1.0 | 21 | NULL | " |
| active_strong_trend | 0 | 0.001 | 3.0 | 5 | NULL | " |
| vts_trend, vts_quant | 250,000 | 0.05 | 1.0 | 21 | NULL | " |
| vts_breakout | 200,000 | 0.05 | 1.0 | 21 | NULL | " |
| vts_oscillator, vts_pattern, vts_reversal | 150,000 | 0.05 | 1.5 | 14 | NULL | " |
| vts_strong_trend | 0 | 0.001 | 3.0 | 5 | NULL | " |

**The strong-trend swap is per pair, not per strategy:** `market-scanner.ts:855-860` (`isStrongBullDbs`) swaps a pair's whole profile to `strong_trend` when its DBS is strong.
**`pattern_high_price` is registered as "no ceiling"** (max price 99,999,999.99 on all 28 rows; am.11). **One max-price threshold is registered.**

### 3.2 xStock (`xstock_spot`), 30 rows: read 12-06 11:2xZ

| mode | path | min price | max price | max spread % | history days | depth | LQ min | VN max | DI min–max |
|---|---|---|---|---|---|---|---|---|---|
| both | (NULL) ×2 per mode | 1.00 | — | 1.00 | 30 | — | — | — | — |
| both | active_quant | 5.00 | 0 (= off) | 3.00 | 30 | 5,000 | — | — | — |
| both | active_pattern | 0.25 | 99,999,999.99 | 1.00 | 21 | 5,000 | 38 | 0.98 | 5–100 |
| both | vts_pattern | 2.00 | 0 (= off) | 3.00 | 14 | 2,000 | 38 | 0.98 | 3–100 |
| both | vts_quant | 0.05 | 99,999,999.99 | 1.00 | 21 | 2,000 | 38 | 0.95 | 15–100 |
| paper | active_trend / breakout | 0.25 | 99,999,999.99 | 0.50 | 30 | — | 38 | 0.826 | 10–100 |
| paper | active_oscillator / reversal | 0.25 | 99,999,999.99 | 1.00 | 21 | — | 38 | 0.826 | 0–40.3 / 0–42.8 |
| paper | vts_trend / breakout | 0.01 | 10,000 | 1.00 | 30 | — | 38 | 0.95 | 10–100 |
| paper | vts_oscillator / reversal | 0.01 | 10,000 | 1.00 | 30 | — | 38 | 0.95 | 0–42.8 / 0–45.2 |
| paper | vts_strong_trend | 0.01 | 10,000 | 1.00 | 30 | — | 33 | 0.98 | 0–100 |
| live | active_trend / breakout / oscillator / reversal / strong_trend | 0.01 | 10,000 | 1.00 | 30 | — | 38 (33 s_t) | 0.826 (0.95 s_t) | per path |
| live | vts_trend / breakout | 0.05 | 99,999,999.99 | 1.00 | 21 | — | 38 | 0.95 | 10–100 |
| live | vts_oscillator / reversal | 0.05 | 99,999,999.99 | 1.50 | 14 | — | 38 | 0.95 | 0–42.8 / 0–45.2 |

Min volume is 0 on all 30 rows. **Paper has no `active_strong_trend` row; live has no `vts_strong_trend` row.** A max price of 0 means no ceiling (`global-filter.ts:116-117`, `pattern-filter.ts:193-194`: the gate fires only when `maxPrice > 0`).
**xStock `min_history_days` is not a gate.** The history gate counts bars against `module_constants` `xstock_spot.min_ohlc_history_bars` = **24** (read 12-06; updated 2026-05-15), `global-filter.ts:165-171`, `pattern-filter.ts:247-252`.

### 3.3 The resolver: where each threshold actually comes from

| source | crypto | xStock | binding today? |
|---|---|---|---|
| (1) the `screener_filters` row | all paths | X1 ← `active_quant`; X2 ← `vts_pattern` (paper) / `active_pattern` (live); X3 ← `vts_*` families (§4) | yes |
| (2) code default when the column is null | `minVolume ?? '1000000.00'`, `minPrice ?? '0.01000000'`, `maxBidAskSpread ?? '1.00'`, `minHistoryDays ?? 30` (`market-scanner.ts:538-545`); IMF `lqMin '0'`, `vnMax '999'`, `corrMax '0.95'`, `diMin '0'`, `diMax '100'` | `?? '0'` on every column = gate off; history bars `?? 24` | **No for screener columns: every crypto row has all four values set, so no default binds.** The IMF defaults bind only when a family row is missing, and a missing family row is skipped silently. xStock history default (24) equals the live value (24), so it does not bind. All are §11-shaped and latent. |
| (3) the strong-DBS swap | `market-scanner.ts:855-860` | none found | yes, per pair |
| (4) the NaN sentinel | `fx5-scanner.ts:731-733` → `:982`, `:983`, `:1051` | — | **latent; live exposure none.** It contradicts `fx5-scanner.ts:720` ("DB is sole authority") (am.11) |
| (5) the unified filter gateway | parsed thresholds, no reached caller found | — | latent fifth source; **NOT RE-READ** |
| (6) ★ **the default filter PATH** (r2, F1): `getScreenerFilters` sets `filterPath = params.filterPath \|\| 'active_quant'` (`storage.ts:1213`). A caller that passes no path gets `active_quant`. | the SQE (`core/filters/signal_quality_evaluator.ts:233`) reads `regime_weight_min` and `final_score_min` this way; the signal orchestrator's existence check (`signal-orchestrator.ts:2257`, returns `no_filters` on a missing row, no field read found); the legacy recalibration task (`screener-recalibration-task.ts:58`, §13 G7) | the SQE, same call with `assetClass` | ★ **YES — `regime_weight_min` = 0.3000 BINDS** (`:533` pushes a failure below it). `final_score_min` = 0.3500 is resolved but its gate was retired by P19-B8.5a; it is shadow-logged only (`:503-516`). Read 12-06 via `dt-sql`: 0.3500 / 0.3000 on all four `active_quant` rows. |

Also a latent code default beside source (2): the orchestrator's VN veto `parseFloat(activeQuantFilters?.vnMax ?? '0.93')` (`signal-orchestrator.ts:2267-2268`). Crypto `active_quant.vn_max` = 0.85 on both modes (read 12-06), so it does not bind.

**A binding code default is a §11 finding (am.7).** ⛔ **r1 said "None binds today." That was wrong:** the default filter PATH (source 6) binds the SQE regime-weight floor for both classes. It is not a null-column default, which is the class r1 checked, and that is how it was missed. **So `regime_weight_min` and `final_score_min` are part of the registered incumbent** (both classes, both modes, from `active_quant`, values above). Each latent source is listed under G2; source 6 is G2's one binding item.

**Stability of the registered rows (r2, F6; read 12-06 via `dt-sql`):**

| class | mode | rows | distinct non-null paths | NULL-path rows | last `updated_at` | `enabled` | `tunable_status` |
|---|---|---|---|---|---|---|---|
| crypto | live | 14 | 14 | 0 | 2026-04-20 12:58Z | all true | active |
| crypto | paper | 14 | 14 | 0 | 2026-04-20 01:42Z | all true | active |
| xStock | live | 15 | 13 | 2 | 2026-06-10 21:02Z | all true | active |
| xStock | paper | 15 | 13 | 2 | 2026-06-10 21:02Z | all true | active, **pending_layer_3** (two rows: both NULL-path rows, updated 2026-05-07 and 2026-05-18) |

No row has changed since June 10, so the incumbent did not move during any window this audit reads. xStock carries 15 rows per mode: 13 paths plus 2 NULL-path rows (a `count(distinct filter_path)` drops the NULLs). **Whether the `pending_layer_3` status changes what any gate reads is NOT RE-READ;** it is settled at Step 1 with G3.

### 3.4 Read but never applied, or never read

| field / row | where | disposition owed (§15 / rule 18) |
|---|---|---|
| quant `maxPrice` | `market-scanner.ts:541`, parsed, unread | remove under rule 18, or log as left intentionally — **G3** |
| strong-trend `maxPrice` | `market-scanner.ts:520`, parsed, unread | same — **G3** |
| `minLiquidity`, `minMarketCap` | parsed, no gate | same — **G3** |
| the 4 xStock NULL-path rows | no lookup selects a NULL path | same — **G3** |
| xStock `active_trend/breakout/oscillator/reversal` (paper) and `active_strong_trend` (live) | `loadXstockFilterConfigs` reads only `active_quant` + one pattern row + `vts_*` | **🟥 §4** |
| xStock `min_history_days` | documented as corpus metadata (`pattern-filter.ts:103`) | left intentionally per B79.0m.b2; logged here, no work |
| `volume_24h_min` (50,000 on xStock `vts_quant`, both modes), `corr_max` (0.92 on every xStock row), `exclude_stablecoins`, `min_market_cap` on xStock rows | columns present; **whether any xStock gate reads them is NOT RE-READ** | settled at Step 1 with G3 |

---

## 4. 🟥 THE xSTOCK FILTER ROWS ARE READ FROM THE WRONG AXIS

`loadXstockFilterConfigs` (`xstock_spot/eval-cycle.ts:145-156`; the three reads at `:146`, `:148`, `:151`):
```ts
const FAMILY_PATHS_FOR_BUNDLE = ['vts_trend', 'vts_reversal', 'vts_breakout', 'vts_oscillator', 'vts_strong_trend'] as const;
const globalQuant = await storage.getScreenerFilters({ mode, assetClass: 'xstock_spot', filterPath: 'active_quant' }).catch(() => null);
const patternPath = mode === 'paper' ? 'vts_pattern' : 'active_pattern';
...
for (const fp of FAMILY_PATHS_FOR_BUNDLE) { const row = ...; if (row) families.set(fp, row); }
```
Its one caller is `xstock_spot/scanner.ts:761`, `loadXstockFilterConfigs('paper')` (imported at `:753`), inside the B-NEW-34 block that routes the rotation batch into the VTS evaluation pipeline. **This is the only xStock filter bundle, and the evaluation it feeds also produces the active-path (`paper_sim`) admissions** (§6: 54 `admitted` rows on 48 symbols in a Friday hour).
The route is `eval-cycle.ts:1428` → `dispatchXstockActiveSignal`, gated on `system_context.isEngineActive` (`active-dispatch.ts:174`) → `orch.dispatchExternalSignal` (`:296`). The eval-cycle's own `admitted` rows are stamped `mode: 'vts'` (`eval-cycle.ts:1304`), so the 54 `paper_sim` rows are the active engine's, not the eval-cycle's. Two read-failure shapes differ: a failed `active_quant` read becomes `config_row_missing`, a refusal (`global-filter.ts:102-105`); a missing family row is skipped silently (`imf-evaluator.ts:137`).

What follows from the code:
1. **The axis is mode (`paper`/`live`) for one row and active/VTS for the others, and the active/VTS axis is fixed at `vts_*` for the family IMF rows.** So xStock paper active trading runs on the VTS family thresholds. The `active_trend/breakout/oscillator/reversal` paper rows are never read.
2. **The live branch is never exercised** (both sites hard-code `'paper'`: `scanner.ts:761` and `:948`, item 5). If it were, `vts_strong_trend` does not exist in live, so the live `strong_trend` family would be skipped silently (`if (row)`), and a failed read becomes `null` through `.catch(() => null)`.
3. **Two rows with no ceiling (`active_quant`, `vts_pattern` max price 0) are fine:** 0 means off.
4. ★ **(r2, F2a) The VTS reads the ACTIVE global row too.** One bundle feeds both the VTS evaluation and active dispatch, so xStock VTS runs on `active_quant`'s global thresholds (min price 5.00, max spread 3.00, depth 5,000). **On xStock there is no active-versus-VTS distinction at the global pre-filter at all** — the axis problem cuts both ways.
5. ★ **(r2, F2b; r2.2 two sites) The `'paper'` pin is TWO sites and makes all 15 live xStock rows (13 carrying a filter path) unreachable:** `scanner.ts:761` passes `'paper'` to `loadXstockFilterConfigs`, and `scanner.ts:948` passes a second literal `'paper'` into `evaluateXstockPairForVTS` (received as `mode` at `eval-cycle.ts:334`), which drives the per-pair fallback lookups and the pattern-row selector. **Fixing `:761` alone changes nothing** (Langston, gate 2). At Phase 21, xStock live mode would run on the paper rows. **This is independent of the active/VTS axis decision** — fixing the axis does not fix it, and vice versa. It carries a Phase-21 consequence, so it goes to Kyle via PM as its own item (§13 G4b).
6. ★ **(r2, F7) A failed bundle read is silent, and the "unit tests only" fallback is reachable in production.** Each of the three reads ends `.catch(() => null)`. A `null` then sends every pair to the per-pair fallback lookup, which `global-filter.ts:88-89`, `pattern-filter.ts:144-145` and `imf-evaluator.ts:128-129` each describe as back-compat "(e.g. unit tests)". That comment is false at the ref: the production bundle reaches it. Langston counts it at about 1,638 lookups per cycle (**NOT RE-READ**), with no counter or alert to show it happened. Folded into G2.

**Bug-investigation outcome — SPLIT, per part (r2, F2c; r1 called the whole thing "2 or 3"):**
- **The hard-coded `vts_*` family paths and the hard-coded `active_quant` global row: outcome 2** (working as designed, unaddressed). The B-NEW-34 history shows the bundle was built for the VTS rotation, and active xStock evaluation joined it later. Which rows active xStock *should* read is a decision, not a defect fix.
- **The pattern-row selector (`mode === 'paper' ? 'vts_pattern' : 'active_pattern'`): outcome 1** (a real defect). It substitutes MODE for engine state. The crypto design one file over chooses all 14 paths by engine state (`fx5-scanner.ts:715`, `:748`, `:781`, `:802`: `isPassiveLearningMode ? 'vts_…' : 'active_…'`), so the intended axis is on the record and this line contradicts it. **(r2.2) Narrowing: with `scanner.ts:948` pinned to `'paper'`, the `'active_pattern'` arm is unreachable at the ref, so today the selector and the hard-coded global row produce the SAME behaviour: a VTS row read while the engine is active. The axis decision must not treat the pattern lane as correct in any reachable state.**
- **Either change moves the incumbent for every xStock cohort and is epoch-resetting** (row 99), so even the outcome-1 part waits for the axis decision rather than being fixed alone.

**DISPOSITION: decision required — no work, on this document.** Proposal for Kyle's list: fold the axis decision into this batch's Step 1 (disposition 1), because KD-184's xStock baseline cannot be registered until it is known which rows are live. Recommendation: register the incumbent **as it runs** (VTS family rows for paper active xStock), and put the axis correction to Kyle as a separate epoch-resetting change.

---

## 5. ARCHIVE COVERAGE AND RETENTION, PER INPUT (am.4, am.6)

Reach is a date range read 12-05/12-06, bounded by the live retention at that time. It moves daily.

| input | source | reach (read 12-05/06) | covers |
|---|---|---|---|
| crypto pre-filter refusal (label, observed, threshold) | `signal_eval_archive` hot table | from 11-21 (15 days hot) | 11 of 15 crypto refusing branches (7 of 11 market-scanner + 4 of 4 FX5 IMF, §1). **Stablecoin and history refusals: none** (am.10) |
| crypto price, 24 h volume, bid/ask | snapshot archive | from about 11-01 (30 days; **partition inference, NOT RE-READ**) | **USD/USDC/USDT quotes only** (**NOT RE-READ**) |
| OHLC (for LQ/VN/DI, history) | OHLC store | 30 days | needs recomputation; inputs not archived per decision |
| xStock price, bid/ask, depth | xStock snapshots | from 11-06 | 30 complete UTC days, plus newest 240/60 rows per symbol |
| xStock pre-filter refusals | **none** | — | — |
| the DBS at decision time (which profile applied) | **none** | — | — |
| logs | **not a source** (am.10) | — | — |

**Governance gap:** System Manual line 11257 states "~90-day retention" for the archive. The hot table holds 15 days. The difference is likely the cold-object tier; this is **NOT RE-READ** and is filed at G1.

---

## 6. ACCEPTED AND DECLINED, COUNTED SEPARATELY (rider 1)

Crypto window 12-05 12:00–13:00Z. xStock window 12-04 15:00–16:00Z (a Friday regular session; the crypto window sits inside the xStock weekend close).

| class | mode | stage | accepted | declined | symbols |
|---|---|---|---|---|---|
| crypto | paper_sim | pre_filter | — | 78,465 | 1,410 |
| crypto | paper_sim | sqe | 0 | 40 | 1 |
| crypto | paper_sim | admitted | 102 | 0 | 5 |
| crypto | paper_sim | rtb_price | 0 | 3 | 2 |
| crypto | paper_sim | rtb_price_shadow | 14 (shadow) | — | 9 |
| crypto | vts | strategy_internal | 0 | 4,189 | 70 |
| crypto | vts | tcl | 0 | 23 | 2 |
| xStock | paper_sim | pre_filter | **no record** | **no record** | — |
| xStock | paper_sim | sqe | 0 | 2 | 2 |
| xStock | paper_sim | admitted | 54 | 0 | 48 |
| xStock | paper_sim | rtb_price | 0 | 12 | 12 |
| xStock | paper_sim | entry_fill | 6 | — | 6 |
| xStock | vts | strategy_internal | 0 | 40,239 | 415 |
| xStock | vts | sqe / tcl | 0 | 591 / 527 | 64 / 102 |
| xStock | vts | admitted | 70 | 0 | 67 |

The pre-filter row carries no `accepted` key; every one is a refusal. **There is no pre-filter pass record on either class.** Crypto `strategy_internal` and `tcl` rows are all mode `vts` in this window.

**Crypto pre-filter refusals by label (same window):** low_volume 30,928 (1,203 symbols) · pattern_low_price 26,734 (1,071) · pattern_low_volume 5,948 (193) · family_imf_lq 5,327 (55) · pattern_imf 2,952 (93) · family_imf_di 2,942 (76) · low_price 1,786 (72) · wide_spread 1,065 (55) · pattern_wide_spread 531 (34) · family_imf_vn 252 (2).

**Denominators (rider 3, am.7, am.8):**
- **The denominator for each gate is the count of candidates that REACHED it.** The archive holds refusals only, so a reached count is passes + refusals, and passes are not recorded. ⇒ **every pre-filter pass rate is UNKNOWN from the archive.**
- quant `low_price`: reached = passed volume. pattern `pattern_low_price`: reached = cleared stablecoin exclusion (price is checked before volume on this lane). These are three separate denominators (am.8); `pattern_high_price` has no ceiling, so it has no refusals.
- crypto stablecoin and history refusals write nothing ⇒ wording: **"archived pre-filter refusals (11 of 15 crypto refusing branches: 7 of 11 market-scanner, 4 of 4 FX5 IMF)"** (am.10). The §6 label counts include the FX5 IMF rows.
- **xStock: the denominator is UNKNOWN at every pre-filter gate** (no writer).

---

## 7. RECONSTRUCTION GRID — one known pass and one known refusal per limit × class, from decision-time inputs only (rider 2)

| limit | crypto refusal | crypto pass | xStock refusal | xStock pass |
|---|---|---|---|---|
| volume | **REPRODUCED where a snapshot exists:** 12:00–12:20Z, n=10,302 refusals on 1,200 symbols; 2,284 (22%) had a snapshot within 10 min (median lag 107 s). Rebuilt as snapshot `volume_24h × last`: 1,934 within 1%, 2,280 within 10%, 2,283 also refuse, median ratio 1.000 | **REPRODUCED for 626 of 656 covered passes** (below) | NOT EXERCISED — no refusal record | NOT EXERCISED — min volume 0 on every row (gate off) |
| price | **REPRODUCED:** 774 of 1,263 exact; all 1,263 also refuse | REPRODUCED (633 of 656) | NOT EXERCISED — no record | NOT EXERCISED — no pass record with inputs |
| spread | **NOT REPRODUCIBLE:** 2 of 115 within 1%; 34 of 55 symbols have no snapshot | REPRODUCED (642 of 656) | NOT EXERCISED | NOT EXERCISED |
| history | NOT EXERCISED — no record (am.10) | NOT EXERCISED | NOT EXERCISED | NOT EXERCISED |
| depth | NOT EXERCISED — floor NULL | NOT EXERCISED — floor NULL | NOT EXERCISED — no record; the gate also skips on the −1 sentinel (am.5) | NOT EXERCISED |
| IMF LQ / VN / DI | record carries observed + threshold, so the refusal is **self-evidencing**; rebuilding the observed value needs OHLC inputs that are not archived | NOT EXERCISED | NOT EXERCISED | NOT EXERCISED |

**Known passes, crypto:** 4,371 pass rows (admitted and later) on 73 symbols; 656 had a snapshot within 10 min (42 symbols, median lag 7.6 s). On the standard profile: volume passes 638, price 633, spread 642, all three 626. **The 30 that fail the standard profile (UAI, ZEREBRO, STRK, TRUMP, VVV, PIEVERSE, ALGO) are consistent with the strong-trend profile.**

**FINDING (folded, no decision): a pass records neither its inputs nor which profile applied, and the DBS at decision time is not archived.** A pass is provable only when it passes both profiles. **DISPOSITION: folded into this batch's capture item (iii) below.**

---

## 8. THE KEY SETS PER CLASS (am.4: enumerated, not text-matched)

| class / stage | features | modulators | gate_decision |
|---|---|---|---|
| crypto pre_filter | schema_version | schema_version | label, observed, threshold, schema_version; FX5 rows add di, diMin, diMax, lq, lqMin, vn, vnMax |
| crypto strategy_internal, tcl | detailReason, sourcePool, would_admit_basis, would_admit_v0 | — | accepted, gate, isPostSignalRejection, reason |
| crypto admitted | predictiveConfidence, regimeWeight, sourcePool | chain_modulated_confidence | accepted, gate, gateConstantsVersion, path |
| crypto sqe | — | — | accepted, gate, holdingStrategy, path, reason |
| rtb_price | — | — | signalId, rtbQueueId, bid, ask, askAgeMs, entryPrice, stopPrice, targetPrice, passes, reason, basis |
| rtb_price_shadow | — | — | the rtb_price set + adverseR, rrAsk, rrFloor, rrFloorUnresolved, rrWouldRefuse, spread, stopRoom, flipsSinceLastRow, sample, decision |
| xStock strategy_internal | detectDbsScore, macro, detailReason, sourcePool, would_admit_* | — | as crypto |
| xStock sqe, tcl | detectDbsScore, macro, would_admit_threshold | — | makerNetEvAdjusted, netEvFloor, policy, takerNetEv |
| xStock admitted | atrAtOpen, entryPrice, stopLoss, target, netRewardToRisk, positionSize, quantity, pairIdHash, hybridScore, phase, … | — | chosenMode, netEv, takerNetEv, levelRebase |
| xStock pre_filter | **stage does not exist** | | |

**No signal id or decision id exists on any row before `rtb_price`.** Upstream rows join only by symbol + time (key sets enumerated over the window, not the whole table). After `rtb_price`, taker `admitted` and `entry_fill` rows carry `rtbQueueId` inside the entry-shadow record (`active-execution-engine.ts:8061-8065`). `signal_eval_provenance.archive_id` is a 1:1 link to the archive row, not a decision id.

---

## 9. PASSED BUT NOT TAKEN (target iii)

Crypto, 12-05 12:00–13:00Z: **102 admitted rows on 5 symbols** (ZEC 36, LIGHTER 40, VVV 1, UAI 8, TRUMP 17), all accepted. **Zero crypto opens** in `closed_trades` or `active_open_positions` for that hour. Control, to show the instrument can see an open: 12 crypto paper opens since 12-04 (latest 12-06 04:10Z), and 4 positions open from 12-05 01:01Z. Three `rtb_price` rows were refused in the hour.
**Why an admitted candidate was not taken is not on the admitted row.** It is in `rtb_shadow_pool_members` (promoted, rank, pool size, SQE verdict). The two join only by symbol + time.

---

## 10. THE STEP-2 DECLARATION, SPLIT (am.4; row 99)

| change | outcome-neutral or epoch-resetting |
|---|---|
| Recording: items (i), (ii), (iii) below | **outcome-neutral** — writes rows, changes no decision |
| Volume-basis correction (reported volume inflated 1.25×–50×) | **epoch-resetting** |
| DI floor fix (`diMin` 5 on xStock `active_pattern` vs `di_min` 0/10/15 elsewhere) | **epoch-resetting** |
| The xStock axis correction (§4), if Kyle orders it | **epoch-resetting** |
| Any threshold value change | **epoch-resetting** |

---

## 11. THE CAPTURE — SCOPE AND COST, FOR KYLE (rows 112–113 and 152 share it)

All capture is active-path only (`!isPassiveLearning`, am.6). **All three items are outcome-neutral.**

| item | what it records | where | known build? | cost |
|---|---|---|---|---|
| **(i) xStock pre-filter refusals + the uncaptured crypto refusals** | the crypto refusal layout (label, observed, threshold), plus history `days` (null-undetermined kept distinct from gate-off), with `asset_class` passed instead of hard-coded | 11 crypto call sites take a class parameter; new hooks at `global-filter.ts`, `pattern-filter.ts`, `imf-evaluator.ts`; the 4 uncaptured crypto branches — 2 stablecoin (`market-scanner.ts:824`, `:1011`) and 2 history (`:889`, `:1052`) (r2, F5) | **yes** (am.5, am.10). **Must land before KD-184 registers the xStock baseline** (am.5) | **Rows: unknown until built.** xStock has no refusal record to count from. Upper bound per cycle = xStock universe × gates reached. Bytes per row are about the crypto pre-filter row's size. **Sized at this batch's Step 2 by one dry-run hour on staging.** |
| **(ii) the inputs skipped after a crypto refusal** | price and spread values not evaluated after a volume refusal (the quant lane, `market-scanner.ts:862-892`, volume first); a refusal row holds only the firing gate's inputs (am.6). Thresholds re-resolved from the cached DBS | extra keys on the existing pre-filter row | no — sized here | **No new rows; about 4 numeric keys on the ~78,500 crypto refusal rows per hour** (window above). Price and spread are already in memory at the call site (`volume24h = v[1] × c[0]`, `market-scanner.ts:779-792`). **Bytes: sized at the dry-run hour as keys × rows × the measured per-key size, not asserted here.** ★ **(r2, F3) History is NOT a free key and is dropped from (ii):** reading it is an `await` per pair (cold-pair I/O, per the `:771-772` comment) — on ~78,500 refusals an hour that is an N+1 read, so it is priced separately at the dry-run or not captured |
| **(iii) passed-but-not-taken, plus the profile on a pass** | on the existing accepted writers (`active-execution-engine.ts:7918` and siblings): the four pre-filter inputs, the profile applied (standard / strong-trend), the DBS | extra payload on existing rows (am.5) | no — sized here | **No new rows; about 8 keys on ~100 crypto + ~55 xStock admitted rows per hour** (§6). Bytes sized at the dry-run hour the same way as (ii) |

**The shared decision id (KD-186 r4 line 73: "Share the decision ID across the xStock pre-filter hooks, the 112–113 market data and row 152's refusal record").** See §12 for the identity answer.

**Kyle's decision:** approve (i) as the known build that comes first, and say whether (ii) and (iii) ride with it. Row 124c's news/on-chain capture is separate and waits on his source and cost call.

---

## 12. OLD CLAUDE'S QUESTION (3): CAN 124b'S SHARED DECISION ID BE THE ID MINTED AT SQE BIRTH?

**Not as the only id.** Three facts at the ref:
1. **Pre-filter refusals happen before SQE birth.** In the window, 78,465 crypto candidates were refused at C1–C3, and 40 reached the SQE. An id minted at SQE birth does not exist for 99.9% of the population 124b and row 112–113 must join.
2. **One pair in one cycle fans out.** xStock: "a pair passing N families + pattern produces" several candidates (`eval-cycle.ts:9-10`). Crypto fan-out across FX5 families is **NOT RE-READ**. So one pre-filter decision can become several SQE-birth attempts.
3. **No row before `rtb_price` carries any id today** (§8).
4. **The mint exists on one path only.** `generateSignalId` (declared `server/utils/signal-id.ts:10`) has **exactly one production call site**, `signal-orchestrator.ts:945`, inside `buildSizedSignalForStrategy`, which `dispatchExternalSignal` (`:598`) reaches — so active crypto and active xStock both mint there. Its only other reference is its unit test (`server/tests/unit/signal-id-format.test.ts`). The VTS lanes mint none. An SQE-birth id therefore cannot key VTS evaluations at all. *(r2, §12 census: the enumeration is now by `git grep` over `server/` at the ref, not a three-file check.)*

**Proposal for OLD and Langston:** mint an **evaluation id** whose grain is **pair × cycle × lane**, where lane ∈ {quant, pattern, family:<f>, strong_trend} — because the crypto quant and pattern lanes are independent loops over the same batch (§1, C1/C2), a pair × cycle id alone would collide across them. **Mint site: batch assembly, `collectAdaptiveBatch` (`market-scanner.ts:497`), threaded into both loops** — not the FX5 scan entry, which runs after the pre-filter and would miss C1/C2. ★ **(r2.2) The mint is pair × cycle, and lane is a FIELD on each record (or a deterministic suffix), so the record key is (evaluation id, lane).** The mint site sees only the quant and pattern loops; the family and strong_trend lanes are chosen downstream in the FX5 scanner after the pre-filter, so they stamp their lane when they consume the id (Langston, gate 2). Every pre-filter row, every 112–113 quote and the strategy fan-out carry it. **SQE birth mints the per-candidate attempt id and carries the evaluation id as its parent.** Row 152 joins fill-stage refusals on the attempt id, and joins back to the pre-filter inputs on the evaluation id. This keeps OLD's "one id, not two" for every record after SQE birth, gives 124b the earlier key it needs, and is the only key that also covers the VTS lanes (fact 4). If the attempt id is defined as pair × cycle instead, fan-out has to be stored as a suffix. Either works; the choice is OLD's and Langston's at the row 152 Step 2.
OLD's (1) identity field and (2) 8a states are answered at the 8a/8b Step 2 (registration), not here.

---

## 13. GOVERNANCE AND OUT-OF-SCOPE FINDS (§9.4)

| # | find | DISPOSITION |
|---|---|---|
| G1 | System Impact Map (lines 596, 1471, 1498) and System Manual (lines 123, 1335, 11257) have the wrong row counts, contradict each other on fallbacks, and state 90-day retention against 15 days hot | **added to this batch (P19-B-DROUGHT-2) Step 10** |
| G2 | latent code defaults and the NaN sentinel (§3.3) | **added to this batch**: each is registered here; a binding one would be §11. Removal or retention is decided at Step 1 with G3 |
| G3 | parsed-but-unread fields and the 4 NULL-path rows (§3.4) | **added to this batch**: delete under rule 18 or log in `DELETED_COMPONENTS_LOG` as left intentionally, at Step 1 |
| G4 | xStock axis (§4) | **decision required — no work, on this document** |
| G5 | the xStock history floor falls back to 24 bars with a console warning if its `module_constants` row is missing (`global-filter.ts:170`) | **added to this batch with G2**; the row exists at 24 today, so it does not bind |
| G6 | the dispatch-skip finding: `dispatchXstockActiveSignal` at `eval-cycle.ts:1428`; the floor continues at `:927`/`:981` and skips active dispatch | **already homed: row 17 addendum** (am.11) |
| G1–G3 (r2) | **F1** (the default filter path binds the SQE regime-weight floor, §3.3 row 6), **F7** (the bundle's silent `.catch(() => null)` and the three false "unit tests only" comments, §4 item 6) | **folded into G2–G3 at this batch's Step 1** — both are part of the incumbent and are registered, not changed, by this audit |
| G4b | **F2(b)**: the `'paper'` pin, at TWO sites (`scanner.ts:761` and `:948`, which change together), makes the 15 live xStock rows (13 carrying a path) unreachable, so at Phase 21 xStock live mode would trade on paper thresholds (§4 item 5) | **decision required — no work, on this document.** Independent of G4; goes to Kyle via PM as its own item |
| G7 | the legacy recalibration task (`screener-recalibration-task.ts:58`, `{mode:'paper'}`, user-id coupled, every 4 h from `server/index.ts:781`) writes only `createCalibration` log rows and reads the default filter path. **Blast radius (r2.2):** its one write is the log row (`:96`); `getCalibrationWithFallback` (`storage.ts:1430`) only reads the log and nothing overlays it onto filter resolution; the log keeps two other writers (`cle-orchestrator.ts:254`, `:440`) and readers including `routes.ts:3495` and `semantic-ingestion-task.ts:277`. **Removing the task removes neither the table nor any page's data source.** If those readers serve the AI pages, the ask is task-only (Kyle 10-19). Langston's count of seven route readers is NOT RE-READ. | **decision required — no work, on this document.** Off Kyle's agreed list, so asked of Kyle via PM: remove the TASK under rule 18 or keep; not filed as a plan row |
| G8 | latent defaults that do not bind today: the VN default (`signal-orchestrator.ts:2267-2268`, `?? '0.93'`; crypto `vn_max` is 0.85), the pattern-lane price defaults (`market-scanner.ts:983` `MAX_PRICE ?? 100_000` with no zero-means-off guard at `:1027`, unlike the xStock siblings `global-filter.ts:117` and `pattern-filter.ts:194`, so a NULL ceilings at 100,000 and a literal `0` refuses the whole book; `:982` `MIN_PRICE ?? minPrice`); and ★ (r2.2) the quant lane's `:541` `parseFloat(filters.maxPrice ?? '100000.00')`, which is **parsed and never read**: `parsedFilters` has five readers (`:683-689`), none of them `maxPrice`, so the crypto quant lane has no price-ceiling gate at all. That is a written-never-read field: rule 18, delete it at this batch's Step 3 (no behaviour change, since the row value is 99,999,999.99). **Measured, `dt-sql` 2026-12-06 ~12:30Z:** `select asset_class, count(*), count(max_price), min(max_price), max(max_price), count(*) filter (where max_price = 0) from screener_filters group by asset_class` → crypto_spot 28 rows, 28 non-null, min = max 99,999,999.99, 0 zero; control xstock_spot 30 rows, 26 non-null, 4 zero (the read can see NULLs and zeros). | **added to this batch with G2** |

---

## 14. NOT RE-READ — load-bearing claims not routed to the fresh reader

Listed for Langston: the gateway's reach (§3.3 row 5); whether `pending_layer_3` changes what any gate reads (§3.3); whether any xStock gate reads `volume_24h_min`, `corr_max`, `exclude_stablecoins` or `min_market_cap` (§3.4); the ~1,638 per-cycle fallback lookups in §4 item 6 (Langston's count, not re-derived); the crypto snapshot reach (partition inference); the snapshot archiver covers USD-stable quotes only; crypto FX5 fan-out; that nothing spread into `features`/`gateDecision` upstream of `rtb_price` carries an id (key sets enumerated over one window, spreads not traced); the System Manual's 90-day line referring to the cold tier.

REVIEWER: claim-only · what other states are consistent with the objects for §4 axis, §6 no xStock pre_filter rows, §8 no id before rtb_price, §12 SQE-birth id cannot key pre-filter · four claims held; three leads (dispatch gate, rtbQueueId after rtb_price, no mint on VTS lanes) re-derived at 2c07b205a and folded into §4, §8, §12 · re-derived y

**r2 (Langston Step-2 CHANGES-NEEDED, inbox 1579101025737121937), each point re-derived at `origin/migration/aws-supabase`:** F1 partially agreed — only `regime_weight_min` binds; `final_score_min` is shadow-logged (§3.3 row 6) · F2(a)(b)(c) agreed (§4 items 4–5 and the split outcome) · F3 agreed (§11 ii) · F4 agreed (§1 C1/C2) · F5 agreed (§1, §5, §6, §11 i) · F6 agreed, measured (§3.3 table) · F7 agreed (§4 item 6) · §12 census agreed (fact 4 and the grain). Extra finds from the re-read: G7, G8 and the orchestrator `:2257` existence check (§3.3 row 6). The r2 corrections were not routed to a second reader; they go to Langston as they stand.

**r2.2 (Langston gate 2 PROCEED with four corrections, inbox 1579111989567950869), each re-derived at `origin/migration/aws-supabase`:** (1) the pin is two sites, `:761` and `:948`; 15 live rows, 13 path-carrying (`dt-sql` by mode: live 15/13, paper 15/13) — agreed, §4 item 5 and G4b · (2) the `active_pattern` arm is unreachable at the ref — agreed, split-outcome bullet · (3) lane is a field on a pair × cycle mint — agreed, §12 proposal · (4) `:541` — **partly agreed:** it is the same `?? '100000.00'` default, but it is never read, so it is a dead parse rather than a latent binding default; registered in G8 with the measured 28-row query · (5) G7 blast radius — writers re-derived (`:96`, `cle-orchestrator.ts:254`, `:440`); route-reader count NOT RE-READ.

---

## 15. HISTORY (`scripts/crew-tooling/history.mjs`, ref `2c07b205a`)

- `market-scanner.ts`: 90 commits, 18 attributed to 11 batches (B-SYMBOL-CLASS-IDENTITY, B-ATR-BAD-PRINT, B-INSTRUMENTS-OVER-RULES, B-SCANNER-EGRESS-NORMALISE, P19-B6.7, P19-B5a, B-4.6-B, B78, B63.4, B63.3a, B63.3).
- `signal-eval-archiver.ts`: 13 commits (B-DB-POOL-GUARD, B-RTB-REFRESH-LIVE-PRICE, B-ENTRY-DISTANCE-GUARD, P19-B8.5b, P19-B5a, B-NEW-53, B70; 3 unattributed). `RUNNING_ISSUES` #582 cites it.
- `xstock_spot/eval-cycle.ts`: 75 commits, 36 batches (incl. B-NEW-34, B-ENTRY-GATE, B-XSTOCK-DBS-TO-STRATEGIES, B-XSTOCK-BID-TRIGGER-RELAND).
- `fx5-scanner.ts`: 125 commits, 22 batches (incl. P19-B5a, P19-B3b, B79.0n.TELEMETRY).
- `b75-retention-sweep.ts`: 40 commits, 17 batches (incl. B-XSTOCK-SNAPSHOT-RETENTION, B-DB-SIZE-RELIEF).
**Intent read:** the pre-filter capture was built for crypto (P19-B5a) and never given a class parameter. The xStock bundle was built for the VTS rotation (B-NEW-34). Both shapes are consistent with an unaddressed decision, not a regression.

---

## 16. WHAT HAPPENS NEXT

1. ~~Fresh reader on §4 and §12~~ (done r1, §14).
2. r2: commit, push; Langston re-reads the corrections per point.
3. PM → Kyle, once Langston rules: §11 (capture scope and cost), G4 (§4 axis), G4b (the Phase-21 paper pin) and G7 (the recalibration task).
4. On Langston's PROCEED, the card moves per his Review field and Step 1 of P19-B-DROUGHT-2 takes G1–G3 and G8.
