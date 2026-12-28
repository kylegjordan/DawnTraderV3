-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-27-b-balance-correctness-proof-mirror-snapshot.sql (B-BALANCE-CORRECTNESS-PROOF, row 87a, P3).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's executeReanchor names mirror_snapshot in its INSERT,
-- so a process still running that code would fail every re-anchor once the column is gone.
--
-- What is lost: the mirror readings kept on anchor rows written since the deploy. The anchor rows themselves, their
-- balances and versions are untouched. Export first if the readings are wanted:
--   SELECT id, mode, anchor_version, mirror_snapshot FROM portfolio_anchor_events WHERE mirror_snapshot IS NOT NULL;
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE portfolio_anchor_events DROP COLUMN IF EXISTS mirror_snapshot;

DELETE FROM _migrations WHERE name = '2026-12-27-b-balance-correctness-proof-mirror-snapshot.sql';

COMMIT;
