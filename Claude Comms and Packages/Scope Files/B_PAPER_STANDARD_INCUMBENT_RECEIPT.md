# B-PAPER-STANDARD-REGISTRATION — Incumbent Receipt, FROZEN HALF (P2)

> **Row 8, MASTER_PLAN item 5 · owner CC-C · scope r5 OBJ-2 · pre-audit §7 P2.**
> **What this is:** the recorded incumbent's configuration, frozen BEFORE any window anchor, so a later outcome cannot choose what it is compared against (r4:484).
> **What this is NOT:** it carries **no starting capital**. Starting capital — and therefore S4's dollar limit and X's dollar denominator — is read **at the window-anchor instant** into the OBJ-5 registration ledger (P5), with Step-2 conditions C-3 (re-read the frozen fields at the anchor and assert value identity) and C-4 (`getMoneyHeld` refusing at the anchor ⇒ the window does not open, no substitute read).
> **Read:** every value below was read from its store by `dt-sql` (database-enforced read-only role) on staging, `read_at` **2026-12-07T00:15:35Z**, or from the deploy record / code at the deployed sha, as each row states. Nothing here is taken from a document.
> **Re-read before commit, 2026-12-07T00:20:33Z:** every `guardrails_v2` field in §3, the anchor version (v6, 6 rows), the three paper_sim calibration epochs and the open counts (4 / 16) read back identical; the deploy record still names `864127d7c…` (00:18:52Z).

---

## 1. The incumbent

**The active paper configuration live at the freeze:** mode `paper`, active trading ON, running the code at deploy sha **`864127d7c896435dedc9c39d2f502f2481b81605`**.

| field | value | store |
|---|---|---|
| deployed sha | `864127d7c896435dedc9c39d2f502f2481b81605` | `/home/deploy/dawntrader-deploy.record` `sha=` |
| deployed at | 2026-12-05T03:20:57Z | same record, `deployed_at=` |
| deployed by (claim) | `cc-c` | same record, `deployed_by_claimed=` (a claim, per `workflow-06-deploy`) |
| running build | same sha | `dist/BUILD_SHA` and the staging checkout HEAD, both read equal |
| open deploy windows at read | 8 batches listed `in_window` | same record. ⚠️ KD-56: `dt-deploy` refuses inside a window open in `DEPLOY_WINDOWS.jsonl`; this receipt does not open one |

## 2. Configuration versions

| surface | version identity | store |
|---|---|---|
| risk settings | `guardrails_v2` paper row `aead28bb-11f4-415e-a472-a4feb671c8da`, `last_updated` 2026-10-06T15:42:52.101Z by `p19-b8-5-sizing-tune-2 (measured iteration)`; `locked_by_user` `{"maxTotalExposurePct": true, "maxPositionPercentPct": true}` | `public.guardrails_v2`. ⚠️ A second table `dawntrader_v2.guardrails_v2` (8 columns) exists; it is **not** the store the sizer reads and is not used here |
| anchor version in force | **v6** — `auto_divergence`, 820.00 → 824.11, `occurred_at` 2026-11-20T07:41:46.30997Z (max `anchor_version` = 6 of 6 paper rows) | `portfolio_anchor_events` (paper) |
| prior anchors (context only) | v5 `measurement_override` 824.11 → 820.00 at 2026-10-06T15:52:57Z · v4 `auto_divergence` 2250.00 → 824.11 at 2026-08-12T04:19:20Z | same |
| calibration epoch | crypto_spot / paper_sim **3** (2026-09-15, `b-price-side-8a-p3`) · xstock_spot / paper_sim **8** (2026-11-07T19:06:15Z, `b-price-side-1250`) · `*` / paper_sim 2 (2026-06-09, `b45-fee-epoch-bump`) | `module_constants`, `module_name='calibration_epoch'`, lane in `constant_name` |
| calibration epoch, other lanes (context; not the incumbent's) | `*`/live 2 · `*`/vts 3 · crypto_spot/vts 8 · xstock_spot/live 3 · xstock_spot/vts 11 | same |
| scoreboard epoch start | 2026-10-06T15:52:57.213Z | scoreboard `epoch_started_at` |
| sizing buffer | `active_sizing.max_position_buffer_factor` = **0.97** (2026-05-05, `b72-step3-commit-b`) | `module_constants`; read in code by `getMaxPositionBufferFactor` (`server/services/active-position-sizing.ts:92` at `864127d7c`), required — no fallback |

⚠️ **Epoch boundaries are dated by DEPLOY, not `updated_at`** (ADJUSTMENT_FRAMEWORK epoch rule 7). The `updated_at` values above identify the row version; they are not window boundaries.

## 3. Risk budget — as percentages (no dollars in this half)

| field | value | store |
|---|---|---|
| max position | **5.00 %** of money held, × the 0.97 buffer above | `guardrails_v2.max_position_percent_pct` |
| max total exposure | **100.00 %** | `guardrails_v2.max_total_exposure_pct` |
| daily-loss kill switch | **15.00 %** (session-paired denominator, System Impact Map :863) | `guardrails_v2.daily_loss_kill_switch_pct` |
| daily-loss warnings | 50.00 % / 75.00 % of the kill-switch budget | `guardrails_v2.daily_loss_warning1_pct` / `_warning2_pct` |
| kill switch tripped at read | `false` | `guardrails_v2.kill_switch_tripped` |
| symbol cooldown | 5 minutes | `guardrails_v2.symbol_cooldown_minutes` |
| low-price rule | threshold 0.0750 · min notional 25.00 · min stop 3.000 × ATR | `guardrails_v2.low_price_*` |
| universe | `TOP_100` | `guardrails_v2.universe_profile` |

**Trade size, as the code computes it:** money held × 5 % × 0.97. Money held = anchor balance + straddler entry cost + realized P&L since the anchor (`getMoneyHeld`, `server/services/guardrail-settings.ts:191-226` at `864127d7c`). Its value is **not** frozen here (see the header).

## 4. Cost basis

| asset class | maker | taker | updated | by | store |
|---|---|---|---|---|---|
| crypto_spot | 0.004 (0.40 %) | 0.008 (0.80 %) | 2026-06-10 | `b45-tier1-seed` | `fee_model` |
| xstock_spot | −0.0002 (a rebate) | 0.0010 (0.10 %) | 2026-09-11 | `b-xstock-fee-contract` | `fee_model` |

## 5. Open-position treatment

**Not recorded as a stored value — the reason:** how positions open at the window anchor are counted is a **rule of the standard**, set in proposal r14 (P6), not a value any store holds. What this receipt can freeze, and does:

- **The code fact the rule must respect:** the straddler term in money held is **constant for the life of an anchor** — `getStraddleEntryCostAt` (`server/storage.ts:3365` at `864127d7c`) sums entry cost of paper positions opened before the anchor instant and not closed by it, whatever happens to them later. It moves only on a re-anchor (scope OBJ-6 point 5).
- **The measured state at read** (`active_open_positions`, paper): **crypto_spot 4** open (opened 2026-12-05 01:01Z → 2026-12-06 15:46Z) · **xstock_spot 16** open (opened 2026-11-24 15:53Z → 2026-12-04 22:48Z). This is the book as it stood at the read, not at the window anchor; the anchor-instant count is P5's.

## 6. Eligible session calendar

| class | calendar | store |
|---|---|---|
| crypto_spot | 24/7 | no session-hours module for the class at `864127d7c` — `server/asset_classes/crypto_spot/` holds only `friction.ts`, `index.ts`, `pattern-pool-filters.ts`, `regime-thresholds.ts` (directory listing at the sha) |
| xstock_spot | open Sun 20:00 ET → Fri 20:00 ET (24/5); closed Fri 20:00 → Sun 20:00 ET, DST-aware | code, not a table: `server/asset_classes/xstock_spot/market-hours.ts:81-83` at `864127d7c`; weekend shutdown/restart in `server/services/session-lifecycle-controller.ts` |
| xstock_spot — US holidays and half-days | **Not recorded — the reason:** no holiday store exists at `864127d7c` (no holiday or calendar table in the database; `market-hours.ts:25` states holidays and shortened sessions are NOT included). Row 166b1 (`#392`) builds it. Until it lands, a US holiday inside the window reads as a false-open day; r14 must say how such a day is counted | — |

## 7. Denominator for each comparison tier

The return rule is r4:488 — **flow-adjusted change in marked equity ÷ starting equity** of the period compared. Per tier:

| tier | denominator | recorded where |
|---|---|---|
| (3) prospective paper beside the incumbent and cash | the window's starting capital | **Not in this half — the reason:** it is read at the window anchor into the OBJ-5 ledger (P5), by scope r5 OBJ-2 |
| (1) same-stream replay · (2) matched historical | the starting equity of the replayed / matched period | **Not recorded — the reason:** no tier-1 or tier-2 period exists yet; row 156 defines those periods and reads each one's starting equity when it does (boundary table, P12) |
| per-trade bars (OBJ-6 point 1) | % of trade size | a ratio; no frozen dollar value |

---

## 8. How this half is checked at the window anchor (C-3)

At the window-anchor instant P5 re-reads, by `dt-sql`, every field in §1-§4 and the open-position counts, and asserts **value identity** with this receipt. Any divergence **re-freezes** the receipt (a new committed revision, before the window opens) and is recorded in the ledger with both values. The window does not open on a receipt that does not match the store.
