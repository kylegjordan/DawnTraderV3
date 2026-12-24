-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-24-b-trade-record-joinability.sql (B-TRADE-RECORD-JOINABILITY, row 114, P1).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's persistExits names parent_open_trade_id in its
-- INSERT, so a process still running that code would fail every alternates write once the column is gone.
--
-- What is lost: the parent open-trade id on alternates rows written since the deploy. The alternates rows themselves
-- and the trades are untouched. Export first if the links are wanted.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE exit_strategy_alternates DROP COLUMN IF EXISTS parent_open_trade_id;

DELETE FROM _migrations WHERE name = '2026-12-24-b-trade-record-joinability.sql';

COMMIT;
