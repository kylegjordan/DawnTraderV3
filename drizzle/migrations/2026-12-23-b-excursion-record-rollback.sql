-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-23-b-excursion-record.sql (B-EXCURSION-RECORD, row 104, P1 + P11).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code writes both objects this file removes: the
-- excursion job writes trade_excursion_record and markPendingMakerFilled writes vts_open_trades.filled_at, so a process
-- still running that code would fail its writes.
--
-- What is lost: the excursion records and the recorded VTS fill times. The trades themselves, their
-- exit records and the bars are untouched; a re-apply recomputes every record still inside the hot horizon. Export first
-- if the records are wanted.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TABLE trade_excursion_record;
ALTER TABLE vts_open_trades DROP COLUMN filled_at;

DELETE FROM _migrations WHERE name = '2026-12-23-b-excursion-record.sql';

COMMIT;
