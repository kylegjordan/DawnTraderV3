# B-SYMBOL-CLASS-IDENTITY (#1024) — FOLLOW-UP 2 — STEP 7 VERIFICATION (first pass, CC-A)

**Batch:** `B-SYMBOL-CLASS-IDENTITY` · sprint row 19 · `#1024` · owner CC-A (OLD Claude) · follow-up 2 (telemetry store keyed by instrument, `class|ticker`)
**Status: OPEN — read 1 and the UI leg are done; read 3 was taken and is UNREADABLE under its own pre-registered control (the xStock count was zero, because the xStock VTS was in its weekend window). It is retaken after the weekend restart. Step 7 does not complete until the retake passes.**
**Pre-registered criteria:** change list `Change Lists/B_SYMBOL_CLASS_IDENTITY_FU2_CHANGE_LIST.md` §6 (C-3, C-4), written before any of this data existed. Nothing below rewrites them.

| field | value |
|---|---|
| deployed sha | `27e33d6c9c9f1c5ed567911b62b1c840979c6f07` (route-(b) re-cut onto the serving sha `789108a17`; Langston PROCEED `1578339577658085449`; placed on the review branch by the `-s ours` merge `bcfe5c8fd`, tree unchanged) |
| deployed at | 2026-12-05T03:19:30Z (`dt-deploy --by cc-a`); staging build `864127d7c` contains it; restart ~03:20Z |
| rollback sha | `789108a17` |
| evidence folder | `Change Lists/B_SYMBOL_CLASS_IDENTITY_FU2_STEP7/` (sha256 of each file as written, before git: §5) |

---

## 1. READ 1 — OFFLINE REPLAY, OLD CODE vs NEW CODE — PASS

**What it is:** the same input, the same pinned clock, two code versions; the only variable is the code. Driver `read1-replay.test.ts` (vitest; builds `new TelemetryAggregatorService('crypto_spot')` when the constructor takes an argument, else the old no-argument form).
- **OLD worktree:** `4df40d4ec^` = `44654c8aedadcd443eb00d9bb6f1b5b1fffd97fe` — `telemetry-aggregator.ts` blob `54722f40…`.
- **NEW worktree:** `a9ea042a2` — `telemetry-aggregator.ts` blob `1a9d9826…`, **byte-identical to the deployed re-cut `27e33d6c9`** (same blob id, read at both refs with `git rev-parse <ref>:server/services/telemetry-aggregator.ts`).
- **Input (population):** 187 events = the KD-121 event chain as committed at `4df40d4ec^` (181 events, `chain.json`) + 6 real staging VTS opens for `CVX/USD` and `DASH/USD` under **both** classes (`collision.json`), appended in real order.
- **Deviation from the plan, stated:** §6 said read 1 runs *before the deploy*; it was run after (2026-12-05 ~09:50Z). It is an offline replay over pinned input in two worktrees, so the deploy cannot reach its result.

| measure | OLD code | NEW code |
|---|---|---|
| rows in the ranked list | 141 | 143 |
| distinct tickers / distinct `class\|ticker` keys | 141 / 141 | 141 / **143** |
| `CVX/USD` | one row, **no class**, 0.3441 STRUCTURAL_TRANSITION (the xStock events overwrote the coin) | crypto 0.4414 TREND_FRIENDLY_STABLE **and** xStock 0.3441 STRUCTURAL_TRANSITION |
| `DASH/USD` | one row, no class, 0.3469 | crypto 0.4228 **and** xStock 0.3469 |
| what the crypto scanner is offered (`getTopPairs`) | 141, of which **131 are xStock-only tickers** | **10, of which 0 are xStock-only** |
| crypto ideal pool | 141 (xStocks throughout) | 10: POPCAT, OP, CVX, SOL/CAD, CAP, DASH, SPACE, ZEC, TRUMP, TON |
| `getAvailableIdealPoolCount` (feeds the log's `Available=`) | 141 | 10 |

**Verdict: PASS.** The old code merges a coin and an xStock that share a ticker into one row with no class, and offers xStocks to the crypto scanner; the new code keeps both instruments and offers the crypto scanner only coins. Output: `read1-out.txt`.
**Positive control inside the read:** the OLD column is the control — the same driver on the same input shows the defect the batch exists to remove, so the instrument can tell the two codes apart.
**One line, not a finding:** both versions return the same duplicated `BTC/USD` rotational entry. That is the probe asking for one candidate with a count of 10 and wrapping; it is identical across the two codes and is unrelated to this batch.

---

## 2. READ 3 — LIVE LEVEL READ WITH THE C-3 CONTROL — UNREADABLE, RETAKE ARMED

**Taken 2026-12-05T12:55:12Z** — one `dt-api GET /api/pairs/ranked?limit=1000` response, and the scanner line nearest it: `2026-12-05 12:55:16 +00:00 … [AdaptiveScan] Target: Ideal=180, Available=11, Actual=11+289=300`.
File: `read3-ranked-2026-12-05T125512Z-unreadable.json`, sha256 `9810a4a2d9147a62e186a96b0c9f4e0c2e0abd06b652e9f3235518ef8222ef68`; same file at Helsinki `/home/langston/inbox/B-SYMBOL-CLASS-IDENTITY/`.

| C-3 condition (as pre-registered) | result |
|---|---|
| no non-crypto key in the crypto ideal set | holds — 11 rows, all `crypto_spot` |
| log `Available=` equals the crypto-only count | holds — 11 = 11 |
| distinct instrument keys ≥ distinct tickers | holds — 11 ≥ 11 |
| **positive control: xStock keys non-zero** | **FAILS — 0 xStock keys** |
| both keys present for any ticker under both classes | vacuous — no ticker under both classes |

**Verdict: UNREADABLE, not a pass** — exactly the case §6 names: *"If the xStock count is zero, the read is unreadable — not a pass — and is retaken later."*

**Why the xStock count was zero — measured, and it is not the code:**
- **The store is in memory and starts empty at each restart.** Only the cascade history is reloaded from disk; the per-instrument store is not. Its history window is 24 hours (`SCANNER_PARAMS.TELEMETRY.HISTORY_WINDOW_MS` = 86,400,000, `server/config/system-guards.ts:176`). So at 12:55Z it held only what the VTS recorded since the ~03:20Z restart.
- **xStock rows do reach this store.** Both VTS writers record through the global store with the row's class (`vts-runner.ts:4434-4435` at close, `:6162-6163` at signal), so the store holds xStock keys whenever the xStock VTS is trading; the crypto readers then filter them out. Absence today is absence of input, not a routing gap.
- **The xStock VTS was in its weekend window for the whole warm-up.** `scheduled_tasks_audit`: `weekend_shutdown` fired 2026-12-05T01:00:24.547Z; the last `weekend_restart` was 2026-11-30T01:00:00.386Z. `vts_open_trades` (`dt-sql`): **xstock_spot — 0 opened and 0 closed since 03:20Z**, last open 01:00:02.64Z, 753 opened in the 24 h before; **crypto_spot — 13 opened and 7 closed since 03:20Z** (the control that the table and query can show activity).

**Warm-up window, stated rather than measured through:** after a restart the store reflects only VTS activity since that restart, up to 24 h. A reading taken before the xStock VTS has opened rows after its weekend restart cannot meet the control.

**Retake:** after the next `weekend_restart` (expected ~2026-12-07 01:00Z), once `vts_open_trades` shows `xstock_spot` rows opened after it. **Alert `d743b700`** (owner CC-A) triggers at 2026-12-07T02:30:00Z. Same instruments, same instant: one ranked response + the nearest `Available=` line, saved to the Helsinki inbox with its sha256. ⛔ **There must be no restart or build change between the weekend restart and the retake** — a restart empties the store again.

---

## 3. UI LEG — CLAUDE-IN-CHROME, ANALYTICS → TOP PAIRS — PASS (for what the panel shows)

**Surface:** `https://188.245.193.8.sslip.io/analytics`, tab **Top Pairs** (component `client/src/components/trading/top-batch.tsx`, which reads `/api/pairs/ranked?limit=100`). Loaded in Claude-in-Chrome with Kyle's session, no login. Read 2026-12-05T13:00:26Z.

| check | result |
|---|---|
| panel renders | yes — table with rank, pair, score, signal type, strategy, pattern, regime, friction, source, last updated |
| badge | **"11 pairs"** |
| table rows in the DOM | **11** |
| cells showing `--` | **0** |
| matches the server | `dt-api GET /api/pairs/ranked?limit=100` at 13:00:38Z returned 11 rows, all `crypto_spot`; **same 11 tickers, same order, same scores to 4 places** (ALGO/USD 0.4381 … NEAR/EUR 0.2725). File `ui-crosscheck-api.json` |

Screenshot: `ui-top-pairs-2026-12-05T1300Z.jpg`.
**Factual note, not a defect:** the panel has no class column — it shows the ticker only. When a ticker is ranked under both classes it will show two rows with the same pair name. The read-3 retake will show whether that occurs on staging; the record for it is the API's `assetClass` field, not the panel.
**Instrument note:** a direct `fetch` from the page returned 401 because the app sends a bearer token, which I did not handle; the server-side `dt-api` read is the cross-check instead.

---

## 4. WHAT STEP 7 HAS NOT YET SHOWN

- **The live two-class case.** Read 1 shows it offline on real staging opens; no live read has yet held xStock keys alongside crypto. That is the retake.
- **The retake could still be unreadable** if no ticker trades under both classes in the window. The control's first half (xStock keys non-zero) is required; its second half is vacuous without a shared ticker, and the record will say so rather than call it shown.

---

## 5. EVIDENCE FILES — `Change Lists/B_SYMBOL_CLASS_IDENTITY_FU2_STEP7/`

sha256 of each file as written into the folder (before git; git may normalise line endings in the stored blob):
```
87c6436bff4f81fe84e0ddfdf1c8debd0523e445c1fa0a4bec7ca1f04b887557  read1-replay.test.ts
3f674e7859021291fec18a044ac7e852e9b53f5eade323ade05e7ca267aa10f9  chain.json
33e2567bc4ca36c12babb869eb96b0aeccdf8a83d9e104ea306a9701a1d7dafd  collision.json
f15523aa4d7d7a674094d25f1a3a36688785e90bf1fdca97479adc038705e311  read1-out.txt
9810a4a2d9147a62e186a96b0c9f4e0c2e0abd06b652e9f3235518ef8222ef68  read3-ranked-2026-12-05T125512Z-unreadable.json
0bcde8c397f99cc5dd226088739b8e4c101c5c19641a497610a2d70bafa112b3  ui-crosscheck-api.json
5b60822ac826c99470fa93eb447e25b8faaf7915781481c94eb6fbf168b693f7  ui-top-pairs-2026-12-05T1300Z.jpg
```
**To re-run read 1:** copy `read1-replay.test.ts` into `server/tests/unit/` of a worktree at each ref, then `READ1_CHAIN=<chain.json> READ1_COLL=<collision.json> READ1_LABEL=<label> npx vitest run <that file>`.
