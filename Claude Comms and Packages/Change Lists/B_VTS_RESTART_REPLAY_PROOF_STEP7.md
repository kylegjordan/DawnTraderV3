# B-VTS-RESTART-REPLAY-PROOF (KD-121) — STEP 7 FIRST-PASS VERIFICATION (CC-C)

change-class: non_architecture · graded ref `ea897b7b2` (Step-4 PROCEED, Discord 1577856383078899733; F-1 folded `d23934833`) · CI 47006458303 4/4 · Step 6 N/A (test-only batch, no runtime change)

## 0. What Step 7 had to show

The committed harness (`server/tests/unit/kd121-telemetry-replay.test.ts`, fixtures `server/tests/fixtures/kd121/`) proves on the restart-**719** capture that the VTS pair-telemetry map is a pure replay of the persisted VTS ledger since boot. Step 7 repeats the whole capture on a **different process** — restart **720** — with fresh snapshots, so the proof is not a one-process accident, and checks the UI shows the same numbers (pre-audit B8 order).

## 1. The process and the window

| item | value |
|---|---|
| process | pm2 `dawntrader` restart **720**, `pm_uptime` 1796249775284 = boot **2026-12-02T22:16:15.284Z** |
| running build | `0c090c5cf` (dist/BUILD_SHA) — `telemetry-aggregator.ts` blob 283e8c0d and `vts-runner.ts` blob 3b8b18c6, the same blobs as restart 719's `dffd30c0e`; build delta to the graded ref recorded in the fixture header `build_delta` |
| restart identity | read before AND after every snapshot (`captures/log.txt`), and again at 02:25:41Z: 720 / 1796249775284 every time — no deploy, no restart inside the window |
| DEPLOY_WINDOWS | open row 01:26:55Z (end 03:45Z, review_by 04:15Z), close row 02:25:41Z `completed`; `dt-obs-windows census` over the register lists no open or STALE row for this batch |

## 2. The three snapshots (laptop clock, ranked-read start)

| snapshot | ranked read | summary `totalSamples` / `pairCount` | replay |
|---|---|---|---|
| snap1 | 01:31:46.812Z | 44 / 40 | exact |
| snap2 | 01:55:36.098Z | 51 / 45 | exact |
| snap3 | 02:20:38.243Z (summary read first, 02:20:37.465Z) | 52 / 46 | exact |

All six reads HTTP 200 through the server-held crew login (`captures/*.err`). Population replayed: 52 events = 2 crypto opens + 50 closes over [boot, snap3]; 51 distinct ids; one same-symbol same-ms close pair (BILI/USD @1796262559378) replayed in ledger append order, its premise verified by exactness (fixture header `tie_premise`). Exclusions are counted in the header (`exclusions`).

## 3. Mutation picks on restart 720 (each must break the replay)

| | pick | must break |
|---|---|---|
| M1 | AERO/USD relabelled `xstock_spot` (1 event) | per-class pair counts (snap3 crypto 17 / xStock 29) |
| M2 | pre-boot crypto close `vts_XMR_USD_1796249285363` (22:08:05Z, before boot) injected | pairCount, set, totalSamples |
| M3 | winning close `vts_MSTR_USD_1796250439218` scored with the open formula | successRate MSTR/USD (1.0 → 0.0) |
| M4 | BILL/USD rank 26, 0.0008 below MRVL/USD; `vts_BILL_USD_1796251579220` hybridScore +0.01 | order + score |

## 4. Result

`tools/mk_test.py <fixtures_r720>` generates a temporary copy of the committed test pointed at these fixtures (FIX path, `dffd30c0e`→`0c090c5cf`, `719`→`720`). **13/13 passed** (first run after the build; re-run at 02:29:50Z, 2.28 s, before this commit); the temporary file was deleted both times and is not committed. Reproduce:

```
python3 "Claude Comms and Packages/Change Lists/B_VTS_RESTART_REPLAY_PROOF_STEP7_EVIDENCE/tools/mk_test.py" "<abs path>/B_VTS_RESTART_REPLAY_PROOF_STEP7_EVIDENCE/fixtures_r720"
npx vitest run server/tests/unit/kd121-step7-r720.tmp.test.ts   # then delete it
```
(`mk_test.py` hard-codes the CC-C clone path; edit the two `C:\DawnTraderV3-analyst` prefixes for another clone.)

## 5. Clock

`captured_at` is the laptop clock; the summary's own `timestamp` is the staging clock. Five ssh round trips at ~02:21Z bound staging-minus-laptop to **[550, 1220] ms** (midpoint 880; staging NTPSynchronized=yes, laptop time service not running). **Immaterial:** no VTS telemetry event of either class lies within ±1.5 s of any snapshot's read window (nearest 11.5 s, an xStock open that writes no telemetry), so any staging-clock `captured_at` inside the bound replays the same event set. Recorded in each snapshot's `stamp.clock`. ⚠️ The restart-719 committed fixtures also carry laptop-clock `captured_at`; the same argument was not re-measured for them — it rests on the 719 exactness.

## 6. UI (Claude-in-Chrome, staging, ~02:24–02:25Z)

- **/analytics → Top Pairs:** "46 pairs"; #25 MRVL/USD 0.3741, #26 BILL/USD 0.3733 (the M4 pair, same order and gap as the snap3 capture); top VELO/USD 0.4953.
- **/goals-engine → Diagnostics:** "Telemetry Pairs (24h) 46", Last Update 3:24:58 AM local.
The UI reads the same map the replay reproduced (46 pairs at snap3, unchanged by the time of the UI read).

## 7. Not established here

- **B7 empty-map control** (pre-audit): valid only if `totalSamples == 0` is read at the NEXT restart's first poll. Watcher armed; no restart has happened since 720. Open until one does.
- Open-side `volZ`/`trendZ` and close `regimeScore` are not reconstructable (never persisted) — outside the assertion surface, as at 719.

## 8. Files

`B_VTS_RESTART_REPLAY_PROOF_STEP7_EVIDENCE/` — `fixtures_r720/` (events.json + snap1-3.json, built by `tools/kd121_build_720.py`), `captures/` (raw ranked reads, summaries, HTTP status lines, the restart log, extractor outputs `ev_crypto/ev_preboot/ev_band.json`, `snaps.json`), `tools/` (`take_snap.sh`, `kd121_build_720.py`, `mk_test.py`). No credential in any file (grep clean).
