# B-XSTOCK-VOLUME-CARRY (row 19a) — STEP 3 CHANGE LIST, for Langston's Step-4 review

change-class: non_architecture (as declared in the scope; unchanged)
Opened by PM 1586485503161671752. Builds what amendment A4.3 (`182207dcb`) lists as cleared. Base = `182207dcb`; the reviewed commit is the one that adds this file.
No deploy, staging read or database read was made. The batch parks before Step 6.

## 1. What was built, against A4.3's cleared list

| A4.3 item | built? | where |
|---|---|---|
| D2 — a missing ATR is not zero volatility | **yes** | seam `active-execution-engine.ts` (the `atr:` argument); evaluator `classifyOpenInputs` + `impactMeasured` |
| D4 stage 1 — per-class stats, reasons, flags, class-local splits | **yes** | `friction-divergence-evaluator.ts` |
| D4 — the route | **yes** | `routes.ts`, `GET /api/diagnostics/friction-divergence` |
| D1 — the floor gate | **yes, offline** | `Change Lists/B_XSTOCK_VOLUME_CARRY_FLOOR_GATE.mjs` (13 self-test cases, incl. your unresolved-join condition and the row-creation case) + the per-open floor receipt in the EVAL log line |
| D1 fold-in — the unaudited writer off the interface | **yes** | `storage.ts` |
| dead-branch removal (anchored by TEXT: the `if (signal.metadata?.volume24h && …)` block through its `Using FX5 volume` log and the `} else {`; at `182207dcb` that is `:8788-8792`, comment `:8787`) | **yes** | seam; `DELETED_COMPONENTS_LOG.md` + archive file |
| D3 (a) depth carry, (b) freshness stamps | **NO — left out, reason in §3** | — |
| D3 (c) knob dispositions | no code by design (ratio_band by design, PM 1586478524519153847) | — |
| scanner read upstream of `eval-cycle.ts:394` | **done (read only)**, finding in §4 | — |

## 2. The changes, file by file

### 2.1 `server/services/friction-divergence-evaluator.ts` (rewritten in place; same two exports plus two)
- **Samples carry `assetClass` and `impactMeasured`.** The split count the trigger reads is CLASS-LOCAL:
```ts
// BEFORE (EV:167)
const splits24h = _samples.filter((s) => s.minNotionalSplit).length;
// AFTER
const splits24h = _samples.filter((s) => s.assetClass === assetClass && s.minNotionalSplit).length;
```
  Decision-neutral today: an xStock open has `liquidityUsd = 0` and returned at the guard before any push, so every sample in the window is crypto. NOT RE-READ by a fresh reader: this rests on the A4.1 code census (no other caller pushes samples; the evaluator has one call site, AEE).
- **The input guard (`EV:134`) now reports one reason in a fixed order and counts every condition that held** (`classifyOpenInputs`, exported for the test): `entry_price_invalid` > `liquidity_absent` > `atr_invalid`; `atr_missing` is a counted condition, never a skip.
- **D2.** `atr: undefined` ⇒ sigma 0, sample pushed with `impactMeasured:false`, flag `atr_missing`, the split counted as before. Sigma 0 makes both legs cost the same, so `divergenceBps = 0` — exactly what the old `?? 0` produced, so the trigger sees the same inputs (test "makes the same trigger decision as the old zero did"). Median and max are taken over `impactMeasured` samples only; `rolling24hCount` stays the split denominator.
- **Skip reasons** (one per skipped open, logged `[B8.2][divergence][SKIP] class=… reason=…`): `paper_anchor_missing`, `paper_anchor_nonpositive` (the old combined return at `EV:108` split in two), `mirror_unavailable`, `live_balance_zero`, plus the three guard reasons. A missing knob row stays an ERROR (`evalErrors`), not a skip.
- **Floor-leg flags** (the open is still evaluated, split false): `floor_absent` (row null), `floor_unparseable` (derived from the branch, not the schema premise — your note (b)), `floor_nonpositive`, `floor_read_failed` (the old bare `catch {` at `EV:160`; the error is now bound and its message kept as `lastError` — your note (a); it also covers the `await import('../storage')` at `EV:153`).
```ts
// BEFORE (EV:156-160)
const floor = g2 ? Number.parseFloat(String((g2 as any).lowPriceMinPositionNotional ?? '')) : NaN;
if (Number.isFinite(floor) && floor > 0) { minNotionalSplit = (qPaper < floor) !== (qLive < floor); }
} catch { /* floor unavailable → leg evaluates false */ }
// AFTER (abridged)
if (!g2) floorFlag = 'floor_absent';
else { const floor = Number.parseFloat(...);
  if (!Number.isFinite(floor)) floorFlag = 'floor_unparseable';
  else if (floor > 0) { floorUsed = floor; minNotionalSplit = ...; } else floorFlag = 'floor_nonpositive'; }
} catch (floorErr) { floorFlag = 'floor_read_failed'; recordError(assetClass, `floor read failed: ...`); }
```
- **Per-open floor receipt (D1 stage 1):** each evaluated open logs `[B8.2][divergence][EVAL] class=… divergenceBps=… impactMeasured=… floor=<value|none> floorReadAt=<ISO|none> split=… splits24h=…`. This is what lets opens after this deploy be graded without the cohort gate. It is a log line only, no new store.
- **Per-class error state:** `evalErrors`, `lastError`, `lastErrorAt`. `getDivergenceStats()` now returns `{ windowMs, countersSince, byClass: { <class>: { rolling24hCount, rolling24hImpactMeasuredCount, rolling24hMedianBps, rolling24hMaxBps, minNotionalSplits24h, skipsByReason, conditionsSeen, flagsByReason, evalErrors, lastError, lastErrorAt } } }`. `countersSince` says the counters reset on restart; the rolling window does too (unchanged: in-memory backstop, not a ledger).
- `__resetDivergenceStateForTests()` added (test-only).
- Unchanged: the knob reads, the anchor/mirror reads, the sizing ratio, `computeDivergence`, the trigger call, cooldown and re-anchor.

### 2.2 `server/services/active-execution-engine.ts` (seam)
```ts
// BEFORE
atr: Number((signal as any)?.metadata?.atr ?? 0),
// AFTER
atr: (signal as any)?.metadata?.atr == null ? undefined : Number((signal as any).metadata.atr),
```
A present non-numeric value still becomes NaN and skips as `atr_invalid`. The dead first volume arm is deleted and the pool/cache arms un-nested one level (the diff is wide for that reason only; their text is unchanged):
```ts
// DELETED (at 182207dcb: comment :8787, the if :8788 through the else :8792)
// Try FX5 metadata first (authoritative source at trade creation)
if (signal.metadata?.volume24h && signal.metadata.volume24h > 0) {
  volume24h = signal.metadata.volume24h;
  volumeBucket = marketVolumeCache.classifyVolume(volume24h);
  console.log(`[I10-VOLUME] Using FX5 volume ...`);
} else {
```
### 2.3 `server/storage.ts` — the D1 fold-in
`upsertGuardrailsV2` is off `IStorage` and is now `private`, with `exec` required (its only caller, `upsertGuardrailsV2WithAudit`, passes its transaction). The `p19-b6-10` regex fence still passes (it checks the name exists in the file). tsc baseline 313/313, so nothing outside called it.

### 2.4 `server/routes.ts` — the route
`GET /api/diagnostics/friction-divergence`, `authenticateToken`, same shape as `/diagnostics/b4/stats`: `{ ok: true, windowMs, countersSince, byClass }`; 500 with `ok:false` on error. Read-only.

### 2.5 Tests — `server/tests/unit/b-xstock-volume-carry-divergence-stage1.test.ts` (19 cases)
D2 (3), the guard order and conditions (3), class-local splits (1), every early return (3), floor flags (4 + the receipt), source fences (4: route, the deleted read, the seam's ATR form, the private writer). Mutations run by hand against the evaluator, each restored: class-global splits → 1 fails; missing ATR treated as invalid → 3 fail; silent floor catch → 1 fails.

### 2.6 `Change Lists/B_XSTOCK_VOLUME_CARRY_FLOOR_GATE.mjs` — the D1 gate, offline
`decideFloorCohort()` takes the held dt-sql output and nothing else. ADMIT only when the paper row's `last_updated` is strictly earlier than `min(closed_trades.opened_at)`; `earliestOpenedAtSource` other than `closed_trades.opened_at` is refused (`active_open_positions.opened_at` is database-clock, A4.3). NULL `last_updated`, a missing row, a non-zero dt-sql exit (no second call) ⇒ UNKNOWN. **Your new condition (1586490271426945117): `unresolvedJoins` — cohort members from the `OPEN_POSITION_OK` receipts with no resolvable `closed_trades.opened_at` — any > 0 ⇒ UNKNOWN for the cohort (`cohort_join_unresolved`); a missing count ⇒ UNKNOWN (`join_count_unknown`), never read as zero.** The audit chain is a diagnostic only, compared as numbers at the column's reported scale (`consistent | mismatch | no_audit_rows | scale_unknown`); a row written in the window with no audit row in the window is `no_audit_row_in_window`, not called unaudited: a row CREATED through the audited wrapper also writes none (`guardrail-audit.ts:32`; case 13). The gate is UNKNOWN either way. A non-positive floor ⇒ `ADMIT_NO_SPLIT`. 13/13 cases pass.

### 2.7 `1-system-manual/DELETED_COMPONENTS_LOG.md` + archive
Entry for the deleted arm; archive `1-system-manual/_archive/deleted-code/active-execution-engine.metadata-volume24h-arm.20261226-B-XSTOCK-VOLUME-CARRY.ts.removed`.

## 3. Left out, and why (PM's instruction: leave out what cannot be built properly without a waiting item)
- **D3 (a), carrying xStock ask-side depth into `liquidityUsd`.** Turning it on gives xStock opens a divergence under the crypto-copied ceiling (25 bps, `impact_k` 1), and an xStock breach re-anchors the SHARED paper anchor. The xStock ceiling is VC-CEILING-v1's output, so building the carry without it would be a live decision change on an uncalibrated knob. Waits on VC-CEILING-v1 and P1.
- **D3 (b), the freshness stamps.** They need a scan-time stamp the scanner does not produce (§4) and the warmed quote limit, a staging read. Waits on P4 and the staging read.
- Until then an xStock open is skipped **visibly**, as `liquidity_absent`, and is counted per class on the new route. The orchestrator's KEEP-AS-DATA comment stays accurate.

## 4. The scanner read (upstream of `eval-cycle.ts:394`) — a finding for stage 2, no code
`server/asset_classes/xstock_spot/scanner.ts:681-706` @ `182207dcb` builds `depthBySymbol` in one SQL statement over `xstock_spot_ticker_snap` (`captured_at > NOW() - 20 min`, `percentile_cont(0.5)` of `ask*ask_qty` and `bid*bid_qty`). Its WHERE clause keeps only rows with `bid_qty > 0 AND ask_qty > 0`, so rows without shown size are dropped **before** the median: the share of rows that had size is not computed or carried, and there is no newest-`captured_at` stamp. A coverage floor (D3) therefore needs a new aggregate in that statement, and the freshness gate needs the stamp. Values ≤ 0 map to −1; a query failure leaves an empty map (−1 sentinel), which `eval-cycle.ts:394` defaults to. DISPOSITION: folded into this batch's stage 2 (P4), no work now.

## 5. Checks run (all local, at the working tree on `182207dcb`)
- `npx vitest run` on the new test + `p19-b8-2-friction-divergence`, `p19-b6-10-legacy-guardrails-retire`, `b-entry-consumption-freshness-engine`: all pass (new file 19/19).
- Full local unit suite: 9 of 532 files fail. 7 fail identically with my four source files reverted to `182207dcb` (no local database, environment fences); the other 2 (`b-balance-session-pairing`, `watchdog-alert-queue`) pass with my changes when run alone (43 pass, 4 skipped), so their full-run failures are load timing. CI is the gate.
- `node scripts/check-tsc-baseline.mjs`: 313 = 313, no regression.
- `node .../B_XSTOCK_VOLUME_CARRY_FLOOR_GATE.mjs`: 13/13.
- In-task fix: the first run failed my own fence because the seam's new comment spelled the deleted key; the comment was reworded.

## 6. A4.3 line numbers
Your 1586490271426945117 table is right: A4.3's `AEE` and `schema.ts` numbers are +1 at `182207dcb` (one line added at `AEE` `:2660`/`:3447` and one above `schema.ts:2150` between `77eb08d42` and `182207dcb`). This change list anchors every seam cite by text with the number at `182207dcb` beside it. The A4.3 table itself gets its corrected numbers in the Step-10 pass, served from the ref with each line's text beside its number.

## 7. D2 and the trigger population (answers your 1586498017970880673, which reviewed the stale A4.1 resend)
Today a missing ATR does NOT return at the guard. The seam at `182207dcb` passes `atr: Number((signal as any)?.metadata?.atr ?? 0)`, so a missing ATR arrives as `0`, and `0` passes `!isFinite(atr) || atr < 0` at `EV:134`. Such an open already reaches the floor block, `_samples.push` and the trigger, with divergence 0. D2 keeps that: the sample is pushed, divergence 0, the split counted. So the split population that `min_notional_delta_max` sees is unchanged, and an `impactMeasured:false` sample can fire `reanchorToLive` through the split leg exactly as it can today. What D2 changes is the median and max (now measured opens only) and the record (`atr_missing`). The unit test 'makes the same trigger decision as the old zero did' fixes that equivalence. The `p19-b6-10` fence at `:89` (`\bupsertGuardrailsV2\s*\(`) still matches the private method's declaration and its `this.` call, so it still proves the V2 write path exists. The `ratio_band` wording narrowing is a Step-10 pre-audit fold.
