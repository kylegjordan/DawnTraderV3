# OBJ-4 LOUD stratum, chunk L1, SETTLED

Code: pin 8c8b46bf6ca88ab29d0cc719d508b5a646192ded. Readers: A (`OBJ4_L1_READER_A.md`) then B blind from the site (`OBJ4_L1_READER_B.md`, its own diff appended). OLD settled each disagreement at the code (Langston r4 (c)); the losing reading is kept verbatim. The class and evidence for every AGREE row are reader A's row, which B matched.

**Rethrow rows** (the class rests on an upward walk under brief rule (b)) carry **`walked by reader search alone`** (Langston ruling `1585194203175190552`, LOUD clause). The compiler-built caller walk passed its positive control at function level (`restoreOpenTradeRecord` → `routes.ts:12481` via the destructure at `:12480`, inside the handler registered at `:12477`); the re-walk of these rows ran 2026-12-23 (OBJ4_REWALK_RUN1.md) and its result is recorded beside each row.

| id | site | settled class | verdict | walk | note |
|---|---|---|---|---|---|
| L01 | asset_classes/xstock_spot/active-dispatch.ts:278 | LOG-ONLY (handled arm, rule a) | AGREE | own body (rule a or the handler itself) |  |
| L02 | asset_classes/xstock_spot/book-state-ring-boot.ts:53 | LOUD | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees (D1) |  |
| L03 | asset_classes/xstock_spot/book-state-ring-boot.ts:99 | LOUD | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees (D1) |  |
| L04 | core/metrics/outcome-feedback-store.ts:212 | LOG-ONLY (uncaught module-load crash) | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L05 | core/metrics/regime-phase.ts:161 | LOG-ONLY (uncaught module-load crash) | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L06 | core/metrics/regime-phase.ts:178 | LOG-ONLY (uncaught module-load crash) | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L07 | core/metrics/regime-phase.ts:264 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L08 | core/rtb/ready_to_buy_service.ts:3049 | COUNTED-NO-READER | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees; walk over-walks past the .catch (W1) |  |
| L09 | core/trading/level-build-config.ts:61 | LOUD | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: confirmed up to the anonymous withBootRetry callback (W4); last hop reader-only |  |
| L10 | exchanges/kraken/kraken.ts:237 | COUNTED | AGREE (class); evidence RULED for A | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees on class (D2) | B wrote that both venue-validate outcomes are read through getSummary. Settled at the code: the object getSummary returns (rtb-metrics-service.ts:566-594) carries openFailed and openFailedByStage and no validateSkipped field, and the only `rtbMetricsService.getStats()` calls are in tests. COUNTED rests on the `rejected` arm (write :245, read :573). Losing reading (B, verbatim from its own diff): "B says both venue-validate outcomes are read through getSummary." |
| L11 | exchanges/kraken/kraken.ts:395 | COUNTED (via the batch-1 retry-failure rethrow) | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees (D3) |  |
| L12 | exchanges/kraken/kraken.ts:407 | COUNTED | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees (D3) |  |
| L13 | markets/kraken-asset-pairs-service.ts:484 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: agrees |  |
| L14 | services/active-engine-service.ts:1023 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: not walkable, the enclosing function is the anonymous queue callback (W4); reader search alone |  |
| L15 | services/active-engine-service.ts:1073 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: not walkable, the enclosing function is the anonymous queue callback (W4); reader search alone |  |
| L16 | services/active-engine-service.ts:1099 | LOUD | AGREE | own body (rule a or the handler itself) |  |
| L17 | services/active-engine-service.ts:1499 | LOG-ONLY | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: not walkable, the enclosing function is the anonymous queue callback (W4); reader search alone |  |
| L18 | services/active-engine-service.ts:1519 | LOUD | AGREE | own body (rule a or the handler itself) |  |
| L19 | services/active-engine-service.ts:1719 | LOUD (conditional: connection-class error and database still unanswered after 60 s) | AGREE | re-walked by the compiler caller walk at 8c8b46bf6, OBJ4_REWALK_RUN1.md: confirmed up to the anonymous withBootRetry callback (W4); last hop reader-only |  |
| L20 | services/active-engine-service.ts:1781 | LOG-ONLY (handled arm, rule a) | AGREE | own body (rule a or the handler itself) |  |

20 rows · AGREE 20 · RULED 0 · walked by reader search alone 16, all 16 re-walked 2026-12-23: 11 confirmed all the way, 2 up to an anonymous callback (L09, L19), 3 not walkable (L14, L15, L17).

**COUNTED reader census:** the value-readers for this chunk's COUNTED rows (L10, L11, L12) are named in `OBJ4_L2_SETTLED.md`, last paragraph (Langston `1585231530907799643`).
