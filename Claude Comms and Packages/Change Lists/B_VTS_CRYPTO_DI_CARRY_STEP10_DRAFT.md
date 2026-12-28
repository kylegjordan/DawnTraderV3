# B-VTS-CRYPTO-DI-CARRY (row 99a, #1273, KD-240) — STEP 10 GOVERNANCE TEXT, DRAFT

> **DRAFT — NOT APPLIED. This text goes into the System Manual, the System Impact Map and `ADJUSTMENT_FRAMEWORK.md` only after 99a is live on staging and its Step 7 read is done (pre-audit §2.12, P6).** Written offline 2026-12-26. Code cited at `origin/migration/aws-supabase` (`server/services/vts-runner.ts`, `server/services/fx5-scanner.ts`). Change-class: **architecture**, so the System Manual, the System Impact Map, `BATCH_CATALOG` and `PHASE_HISTORY` are REQUIRED rows. `<DEPLOY SHA, DATE>` and the Step 7 numbers are filled from the live read, never from this draft.

## 1. System Manual — the "Kernel DI provenance" paragraph (P19-B8.5b, currently :1128-1137): correct the crypto sentence only

**PREVIOUSLY:** "crypto: the scanner's `calculateDirectionalIntegrity` value carried on `ScanBatchPair.di` into `vts-runner`". **That was not true for crypto VTS until this batch.** `getIdealPoolPairs` rebuilt each scanned pair without `di`, and the consumer read it through a cast, so every crypto VTS open ran on the kernel's documented `DI = 50` default (pre-deploy: 0 of 9,424 crypto key-present rows had a non-null `realDiAtOpen`; pre-audit §2.12).

**NOW (replacement sentence):** "crypto: the scanner's `calculateDirectionalIntegrity` value, carried on `ScanBatchPair.di` and then on the VTS pair through `getIdealPoolPairs` (`vts-runner.ts:3288`) on BOTH branches, the scanner batch (`:3335`) and the Active Filter Pool cold start (`:3369`), each as a finite number or `undefined` (B-VTS-CRYPTO-DI-CARRY, `#1273`, live `<DEPLOY SHA, DATE>`; before it, crypto VTS used the default on every open — see `#1273`)." The HONEST-ABSENT contract sentence is unchanged and now true on this lane: an absent or non-finite DI stays `undefined`, the kernel applies `DI = 50`, capture records `realDiAtOpen: null` with `kernelDiProvenance = 'defaulted'`; a finite zero is a measured input. The #502 two-formulas flag is untouched.

**What changes for trading:** the crypto VTS EV gate's quant-trend pWin now moves with real DI (DI 30 → 0.55, DI ≥ 40 → 0.60, DI 0 → 0.40) instead of sitting at the DI-50 value; the `quant-strong_trend` pWin stays DBS-only. No threshold or constant moved. Paper mode and the RTB are not touched (VTS only).

## 2. System Manual — the `ScanBatchPair` interface block (currently :2852-2866)

The block lists neither `di` nor the DBS fields, while the code declares them (`fx5-scanner.ts:379` `di?: number`). Add, after `isBenchmark?`:
```typescript
  di?: number;            // Directional Integrity; carried to the VTS kernel (B-VTS-CRYPTO-DI-CARRY)
  dbsScore?: number;      // DBS fields, carried on both getIdealPoolPairs branches
  dbsCategory?: string;
  dbsSlope?: number;
```
and one line under it: "`vts-runner` reads these typed (`pair.di`, no cast), so a future drop is a compile error, not a silent default."

## 3. System Impact Map — Signal eval archiver row (row 6, currently :2406): correct "BOTH lanes"

**PREVIOUSLY:** "ALSO in B8.5b: kernel DI de-proxied BOTH lanes (`ScanBatchPair.di` carry + xstock `laneRealDi` hoist …)". **NOW:** "… kernel DI de-proxied on xStock at B8.5b; on crypto VTS the `ScanBatchPair.di` carry was dropped at the `getIdealPoolPairs` rebuild until B-VTS-CRYPTO-DI-CARRY (`#1273`, live `<DEPLOY SHA, DATE>`), so crypto VTS opens before that deploy carry the default DI 50 (`kernelDiProvenance = 'defaulted'`)."

## 4. System Impact Map — new entry: the `getIdealPoolPairs` hand-off hop (the map had none)

**`getIdealPoolPairs` (`server/services/vts-runner.ts:3288`) — the crypto VTS pair hand-off.** UPSTREAM: (a) the FX5 scanner's `getCurrentScanBatch` (`ScanBatchPair[]`, carries `di` and the DBS fields); (b) when that batch is empty, the Active Filter Pool cold start (`ActiveFilteredPair`, routing tags `pool: 'rotational'`, `sourcePool: 'quant-trend'`, B37 default unchanged). Both branches return one typed `VtsPoolPair` carrying `di` (finite or `undefined`) and the DBS fields; `atr` rides the scanner branch only and this route does not read it (the open capture takes ATR from `mceContext.indicators.atr`, A13). DOWNSTREAM: `vts-runner` stamps `sourceMode:'vts'` (post-hand-off, the possession-boundary entry), passes `pair.di` to `generatePhase10Signal` (`:6111`) and the net-expectancy kernel, and prints `[21][DI_DIST]` per pair per cycle (`:6433-6434`; logged nothing before this batch). SHARED STATE: none written. BLAST RADIUS: crypto VTS only; a dropped field here silently defaults the kernel's DI. **"If I change X, check Y":** touch either push → `b-vts-crypto-di-carry.test.ts` (both branches, absent / zero / non-finite controls). **Evidence limit:** the cold-start branch is fence-verified only; `<Step 7: observed [37][COLD_START] or none, stated>`.

## 5. ADJUSTMENT_FRAMEWORK — the epoch event (judged at Step 10)

Record the class-local boundary: crypto VTS `calibration_epoch` 8 → 9 on staging (bootstrap lineage 6 → 7), written by `2026-12-14-b-vts-crypto-di-carry-epoch.sql` with its `calibration_epoch_boundaries` row in the same transaction; dated by the deploy `<DEPLOY SHA, DATE>`, not `updated_at` (rule 7). Pooling across this boundary mixes default-DI and real-DI crypto VTS opens. The operator-run rollback (9 → 10) is a bump and writes its own boundary (rule 3 of the rollback paragraph).

## 6. Other Step 10 rows already known (judged at close)
- Step 7 result per pre-registered rule (§2.12): PASS/FAIL on the first 20 qualifying epoch-9 rows; reported alongside: `defaulted` share by `sourcePool` (a pool with zero `measured` is a finding), measured exact-50 count, epoch-9 rows lacking the provenance stamp, the observed `[21][DI_DIST]` line rate.
- A12 carried to Step 11 verbatim: the cold-start hand-off is fence-verified only; silence in a boot-free window is not live verification.
- Drift alerts expected at the next deploy: `d92423ce`, `0e066248`, `c00423a2`, `3bb19878` (memory carry).
- `RUNNING_ISSUES #1273`: the close, citing the Step 7 read. `SPRINT_TO_LIVE_PLAN.md` row 99a: status to closed. `PHASE_19_PLAN`: N/A (sprint row). `DELETED_COMPONENTS_LOG`: N/A (nothing removed; the cast removal is not a component). `CHANGES_AND_FIXES`: judged — the dropped carry was a real defect since B8.5b, so a registry line is likely owed.
- Order: deploy after row 2d, before row 100 (KD-185 and PM slotting). Row 103's key seed follows 99a Step 5 and owes both C-7 floors at enablement.
