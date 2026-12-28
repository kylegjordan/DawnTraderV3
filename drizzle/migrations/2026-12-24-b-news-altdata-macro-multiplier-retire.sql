-- ═══════════════════════════════════════════════════════════════════════════
-- 2026-12-24 — B-NEWS-ALTDATA-LAYER objective 9 (P9-4): RETIRE B67.1's macro confidence multiplier settings
-- ═══════════════════════════════════════════════════════════════════════════
--
-- Plan: Claude Comms and Packages/Scope Files/B_NEWS_ALTDATA_LAYER_PRE_AUDIT.md (B9, P9-4; Langston Step 2 PROCEED).
--
-- What this deletes: every module_constants row in module 'macro_modifier' EXCEPT the three the external macro feed
-- still reads (b67_1_external_feed_cache_seconds, b67_1_funding_btc_weight, b67_1_funding_eth_weight — read in
-- server/services/external-macro-feed.ts and server/services/autonomy-scheduler.ts), across every scope row, plus the
-- one row of module 'mce_config' (asset_class xstock_spot, constant 'macro_modifier'), which was the xStock stand-in.
-- Their readers — the MCE's macro refresh, its per-class map and the vol/adx stand-in read — are deleted in the same
-- commit; the eleven keys below had no other reader at the ref (two, the z-score lookback-day keys, had none before
-- this batch either). The 'mce_config' module leaves b72-warmup.ts's PREFETCH_MODULES in the same commit.
--
-- ⛔ ROW COUNT: not read on staging before writing (KD-268 database freeze, 2026-12-24 evening). The seed history at
-- the ref puts it at 11 keys × up to two scopes ('*' and 'xstock_spot') = up to 21 macro_modifier rows + 1 mce_config
-- row; the exact count and values are read before the release and written into the rollback (Step-4 carry).
--
-- FORWARD IS SAFE: dt-deploy runs build → db:migrate → pm2 restart, so the new build (which reads none of these and no
-- longer prefetches 'mce_config') is on disk before this runs; execution order is MANIFEST.txt.
--
-- ⛔ ROLLBACK ORDER IS BACKWARDS: code before this commit throws at boot without these rows (b72-warmup refuses a
-- prefetched module with zero rows — 'mce_config'; the MCE's first refresh records each missing macro constant and
-- computeContext throws while its macro context is empty). To roll code back past this commit: run
-- 2026-12-24-b-news-altdata-macro-multiplier-retire-rollback.sql FIRST, then deploy the older sha.
--
-- Rollback: 2026-12-24-b-news-altdata-macro-multiplier-retire-rollback.sql (IN git, beside this file; never listed in
-- MANIFEST.txt — db-migrate's validateManifest refuses a listed rollback).
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DELETE FROM module_constants
 WHERE module_name = 'macro_modifier'
   AND constant_name IN (
     'b67_1_enabled',
     'b67_1_btc_dominance_weight',
     'b67_1_funding_weight',
     'b67_1_mcap_momentum_weight',
     'b67_1_modifier_min',
     'b67_1_modifier_max',
     'b67_1_external_feed_stale_seconds',
     'b67_1_btc_dominance_zscore_lookback_days',
     'b67_1_funding_zscore_lookback_days',
     'b67_1_zscore_min_sample_count',
     'b67_1_asset_class_no_op_active'
   );

DELETE FROM module_constants
 WHERE module_name = 'mce_config'
   AND constant_name = 'macro_modifier';

COMMIT;
