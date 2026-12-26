-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-11-28-b-xstock-retained-ring-writer-guard.sql (B-XSTOCK-BID-TRIGGER-RELAND, sprint row 2,
-- retained-ring increment 1, D1).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The increment-1 code reads and advances the writer guard at boot
-- (book-state-ring-boot.ts) and writes the three writer columns on every ring upsert (book-state-ring-store.ts); with
-- the table and columns gone both fail. The previous code writes neither, and its upserts pass the dropped triggers'
-- absence unchanged.
--
-- What is lost: the writer generation, boot id and sequence stamped on each retained ring row, and the guard's current
-- generation. The ring rows themselves (symbol, spreads, seed basis, source, timestamps) are untouched. Export
-- xstock_book_state_ring_writer_guard and the three columns first if the stamps are wanted.
-- The forward migration's DELETE/TRUNCATE refusal goes with its statement trigger: after this rollback the retained
-- rings table is no longer upsert-only at the database.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DROP TRIGGER validate_xstock_book_state_ring_version ON xstock_book_state_rings;
DROP TRIGGER lock_xstock_book_state_ring_writer ON xstock_book_state_rings;
DROP FUNCTION validate_xstock_book_state_ring_version();
DROP FUNCTION lock_xstock_book_state_ring_writer();

ALTER TABLE xstock_book_state_rings
  DROP CONSTRAINT xstock_book_state_rings_writer_version,
  DROP COLUMN writer_sequence,
  DROP COLUMN writer_boot_id,
  DROP COLUMN writer_generation;

DROP TABLE xstock_book_state_ring_writer_guard;

DELETE FROM _migrations WHERE name = '2026-11-28-b-xstock-retained-ring-writer-guard.sql';

COMMIT;
