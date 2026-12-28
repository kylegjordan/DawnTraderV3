-- ═══════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-24-b-news-altdata-macro-multiplier-retire.sql
-- B-NEWS-ALTDATA-LAYER objective 9 (P9-4). NOT listed in MANIFEST.txt (rollbacks never are).
-- ═══════════════════════════════════════════════════════════════════════════
--
-- ⛔⛔ VALUES ARE FROM THE SEED HISTORY AT THE REF, NOT YET FROM STAGING. They are the last values any migration wrote
-- (2026-04-22b initial seed; 2026-05-07 B79; 2026-05-25 B79.0n per-class seed). The KD-268 database freeze stopped the
-- staging read on 2026-12-24; before the release the live rows are read (dt-sql, one statement) and this file is
-- corrected to them — a row tuned since its seed would otherwise come back at its seed value. Step-4 carry.
-- ⛔ RUN THIS BEFORE rolling code back past the forward commit: that older code prefetches 'mce_config' and needs every
-- macro constant at the MCE's first refresh.
-- ═══════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_btc_dominance_weight',               '0.40'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_funding_weight',                     '0.35'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_mcap_momentum_weight',               '0.25'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_modifier_min',                       '0.85'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_modifier_max',                       '1.05'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_external_feed_stale_seconds',        '300'::jsonb,   'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_btc_dominance_zscore_lookback_days', '30'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_funding_zscore_lookback_days',       '30'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_zscore_min_sample_count',            '48'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', '*',           '*', '*', 'b67_1_asset_class_no_op_active',           'false'::jsonb, 'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_btc_dominance_weight',               '0.40'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_funding_weight',                     '0.35'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_mcap_momentum_weight',               '0.25'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_modifier_min',                       '1.0'::jsonb,   'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_modifier_max',                       '1.0'::jsonb,   'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_external_feed_stale_seconds',        '300'::jsonb,   'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_btc_dominance_zscore_lookback_days', '30'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_funding_zscore_lookback_days',       '30'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_zscore_min_sample_count',            '48'::jsonb,    'b-news-altdata-macro-retire-rollback'),
  ('macro_modifier', '*', 'xstock_spot', '*', '*', 'b67_1_asset_class_no_op_active',           'true'::jsonb,  'b-news-altdata-macro-retire-rollback'),
  ('mce_config',     '*', 'xstock_spot', '*', '*', 'macro_modifier',                           '1.0'::jsonb,   'b-news-altdata-macro-retire-rollback');

-- The forward file's `_migrations` row goes with it (column `name`, scripts/db-migrate.ts), so a later redeploy applies
-- the forward file again instead of skipping it over restored rows (the inc2a precedent).
DELETE FROM _migrations WHERE name = '2026-12-24-b-news-altdata-macro-multiplier-retire.sql';

COMMIT;
