# OBJ-4 CONTRACT + CLEARED throws, chunk T2, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_T2_READER_A.md`; started on brief r2, rows follow r3), then B blind from the site on brief r3 (`OBJ4_T2_READER_B.md`, its own diff appended). OLD settled each difference at the code (Langston r4 (c)); the losing reading is kept verbatim. For every AGREE row the paths and evidence are reader A's row, which B matched; the chain legends (R, K, O and the rest) are in reader A's file.

**No verdict disagreement.** Four rows differ below the verdict: one hop (U32), two path lists (U41, U47), one absorber kind (U42). Each settled at the pin; none changes a verdict.

| id | site | kind | settled verdict | absorber kinds / note | readers | losing reading (verbatim) |
|---|---|---|---|---|---|---|
| U21 | asset_classes/xstock_spot/availability-aggregator.ts:635 | CONTRACT (ordering invariant) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U22 | same file:640 | CONTRACT (invariant) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U23 | same file:654 | CONTRACT (must-not-happen ordering) | UNREACHED-ASSERTED / no-catch | none | AGREE |  |
| U24 | asset_classes/xstock_spot/book-state-ring-boot.ts:22 | CONTRACT (fail-closed time budget) | ABSORBED | boot | AGREE |  |
| U26 | same file:76 | CONTRACT (must-commit) | ABSORBED | boot | AGREE |  |
| U27 | same file:94 | CONTRACT (lost claim) | ABSORBED | boot | AGREE |  |
| U29 | same file:109 | CONTRACT (fail-closed proof) | ABSORBED | boot | AGREE |  |
| U30 | asset_classes/xstock_spot/book-state-tracker.ts:767 | CONTRACT (must-not-happen) | ABSORBED | boot | AGREE |  |
| U32 | core/calculations/level-basis.ts:283 | CONTRACT (exhaustiveness) | ABSORBED | in-app | AGREE on verdict; DIFFER one hop, ruled B | A: "absorbed by the catch at :7599 via :7598" (AEE:8109 placed in `processSignal`). OLD at the pin: AEE:8109 is inside `executeSimulatedTrade` (:7618-:9179), awaited at :9506 inside `processSignal`'s try, so catch :9509 absorbs first. |
| U34 | core/math/maker-taker-decision.ts:225 | CONTRACT (unsupported value) | ABSORBED | in-app | AGREE |  |
| U35 | core/metrics/calibration-epoch.ts:68 | CONTRACT (required DB value) | ABSORBED | in-app | AGREE |  |
| U36 | core/rtb/ready_to_buy_service.ts:2784 | CONTRACT (required input) | ABSORBED | in-app | AGREE |  |
| U38 | core/trading/level-build-config.ts:56 | CONTRACT (required DB rows) | NOT ABSORBED | boot exit | AGREE |  |
| U40 | exchanges/kraken/kraken-websocket-adapter.ts:350 | CONTRACT (required mapping absent) | ABSORBED | in-app | AGREE |  |
| U41 | exchanges/kraken/kraken.ts:102 | CONTRACT (fail-closed refusal) | ABSORBED | in-app, route, boot, script | AGREE on verdict; DIFFER paths, ruled A | B listed as caught paths `cost-metrics.ts:60`, `active-portfolio-manager.ts:610`, `risk-concentration.ts:302`, `strategy-features.ts:134,:331`, `trading-engine.ts:711`, `reb-2-14:488`, `stage-b-validator.ts:102`; A excludes them as having no non-test caller. B, after opening A, confirmed A by name grep. |
| U42 | exchanges/kraken/kraken.ts:128 | CONTRACT (refusal during lockout) | ABSORBED | in-app, route | AGREE on verdict; DIFFER kinds, ruled B | A: "in-app, route, boot". OLD at the pin: the boot path `startup/portfolio-initializer.ts:33` reaches `makePrivateRequest` only through `getAccountBalance`, which returns stale cache or throws at KR:453-460 whenever `isLocked`; when unlocked, `checkRateLimitLockout` (:121-129) cannot throw. So `boot` rests on a static edge no run takes. |
| U44 | exchanges/kraken/kraken.ts:203 | CONTRACT (required config absent) | ABSORBED | in-app, route, boot | AGREE |  |
| U47 | exchanges/kraken/kraken.ts:315 | CONTRACT (required venue data absent) | ABSORBED | in-app, route, script | AGREE on verdict; DIFFER paths, ruled A | B listed `risk-concentration.ts:302`, `strategy-features.ts:331`, `stage-b-validator.ts:102`, `reb-2-14:488` as caught paths; unreached, as under U41. |
| U49 | exchanges/kraken/kraken.ts:459 | CONTRACT (no data to serve) | ABSORBED | route, in-app, boot | AGREE |  |

**Kind:** CONTRACT on all 19 by both readers.
**Counts:** ABSORBED 15 · NOT ABSORBED 1 (U38: `assertLevelBuildKnobsAtBoot` rethrows wrapped at `:62` to `startup/b72-warmup.ts:433` and `index.ts:312` `withBootRetry`, which rethrows a non-database error, so boot fails; a fail-closed boot check) · UNREACHED-ASSERTED 3 (U21-U23), all `/ no-catch`.
**Population for U21-U23 (r3):** `buildEligibleXstockWindowEvidence` searched in the whole tree at `origin/migration/aws-supabase` (`git grep`, tests excluded): its declaration `availability-aggregator.ts:624` and evidence files only. Non-import entry surfaces: the only script naming `availability-aggregator` is `scripts/b-new-34b-prewarm-snapshot.ts` (`:57` type import, `:439` dynamic import of `previewAvailableXstockOHLC`, not this function); none in `package.json`, PM2, Dockerfile, workflows or `comms-infra`. Asserted absence, with that search as its evidence.

**Compiler caller walk (supplied second, read after both readers):** `obj4_callwalk.mjs` at the pin over these 19 sites (`head 8c8b46bf6 program 1469 excluded 178`; sites 19, errors 0; node stops: expanded 73, SEEN 43, ANONYMOUS 8, NO REFERENCES 6, FINDREFS-ERROR 1). Diffed both ways:
- walk -> readers: 220 distinct non-test caller references; 160 cited by line in a reader file. The 60 uncited are all hops inside chains the readers settled: book-state ring boot internals and `book-state-ring-store.ts:386/:396` (= set R's `:385/:398` calls, one to two lines off); kraken.ts internal hops and `reb-2-12-test-harness.ts` call sites, entered only from `routes.ts` inside a try (route kind, already carried); `signal-orchestrator.ts` call sites above an absorbing catch (U32), plus one chain ending in a function with no references. None reaches a throw on a path without an absorbing catch, so none changes a verdict.
- readers -> walk: the walk stops short where the readers continued: `getCalibrationEpoch` (U35) is a FINDREFS-ERROR (stack overflow) and was walked by both readers; U40's caller is a field default (`precisionReader`, `kraken-websocket-adapter.ts:494`), which the walk cannot follow and both readers did; U36, U42 and U44-U49 stop at SEEN because an earlier site in the run expanded the same function. U21-U23: walk finds no non-test caller, matching the readers.

## Reach for U21-U23: exact commands and raw output (Langston 12:04Z, condition (c))

Run by OLD on 2026-12-23 in the checkout pinned at 8c8b46bf6, so a re-run is one command each. The population line above said "evidence files only" for the search at `origin/migration/aws-supabase`; at the pin the whole-tree hits are the declaration and one test file, no evidence file. The last command is the positive control: the same instrument finds the script's real dynamic import of this module (of a different function).

```
$ git -C <pin 8c8b46bf6 checkout> grep -n -w buildEligibleXstockWindowEvidence
server/asset_classes/xstock_spot/availability-aggregator.ts:624:export async function buildEligibleXstockWindowEvidence(
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:27:  buildEligibleXstockWindowEvidence,
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:179:    const exact = await buildEligibleXstockWindowEvidence([settled, forming]);
server/tests/unit/b-xstock-bar-availability-aggregate.test.ts:258:      buildEligibleXstockWindowEvidence([settled, forming]),
$ git grep -n -l availability-aggregator -- package.json 'ecosystem.config.*' Dockerfile .github comms-infra scripts
scripts/b-new-34b-prewarm-snapshot.ts
$ git grep -n -w buildEligibleXstockWindowEvidence -- scripts/b-new-34b-prewarm-snapshot.ts   # 0 lines expected
$ git grep -n -w previewAvailableXstockOHLC -- scripts   # positive control, same instrument
scripts/b-new-34b-prewarm-snapshot.ts:438:  const previewAvailableXstockOHLC = dryRun
scripts/b-new-34b-prewarm-snapshot.ts:439:    ? (await import('../server/asset_classes/xstock_spot/availability-aggregator.js')).previewAvailableXstockOHLC
scripts/b-new-34b-prewarm-snapshot.ts:469:          const preview = await previewAvailableXstockOHLC!(
```

**Conditions (a) and (b):** both T2 readers wrote the r3 field themselves (each file carries the `no-catch` / `latent-absorber` field on its unreached rows), so no field was added at settle from one reader's set, and no field difference needs attributing to a brief revision. Reader A started on r2 and its rows follow r3, as line 3 records.
