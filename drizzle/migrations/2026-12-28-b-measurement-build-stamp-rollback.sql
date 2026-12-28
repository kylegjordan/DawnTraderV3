-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-28-b-measurement-build-stamp.sql (B-MEASUREMENT-BUILD-STAMP, KD-284, P-5).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. This batch's writers name writer_boot_id on insert and write
-- process_boots at boot, so a process still running that code would fail those writes once the objects are gone.
--
-- What is lost: every row's writer_boot_id and every process_boots row, i.e. which build wrote each record after the
-- release. Nothing in the trading decision path reads either. CARRIED_TABLES keep their own writer_boot_id (it
-- predates this batch and is NOT dropped here).
-- Each table is its own transaction (lock_timeout 5s), as in the forward file. Removing the ledger row is part of the
-- rollback, so a later re-apply runs.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE data_archive_exact_evidence DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE cost_environment_snapshots DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_perp_ohlc_1m DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_spot_ohlc_1m DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_perp_ohlc_1m DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_spot_ohlc_1m DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_perp_ticker_snap DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_spot_ticker_snap DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_perp_ticker_snap DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_spot_ticker_snap DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE filter_diagnostics DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE amr_decision_ledger DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE macro_feed_archive DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE pair_scan_archive DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE switch_on_shadow_evidence DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE signal_eval_provenance DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE signal_eval_archive DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE rtb_shadow_pairings DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE vts_open_trades DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE trade_excursion_record DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE decision_quality_audit DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE regime_factor_alternates DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE exit_strategy_alternates DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE exit_decision_archive DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE execution_attempt_audit DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE active_trade_logs DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE active_open_positions DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE closed_trades DROP COLUMN IF EXISTS writer_boot_id;
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
-- P-7's lookup returns the table's row type, so it goes first: the table cannot be dropped while it exists.
DROP FUNCTION IF EXISTS public.writer_boot(uuid);
DROP TABLE IF EXISTS process_boots;
DELETE FROM _migrations WHERE name = '2026-12-28-b-measurement-build-stamp.sql';
COMMIT;
