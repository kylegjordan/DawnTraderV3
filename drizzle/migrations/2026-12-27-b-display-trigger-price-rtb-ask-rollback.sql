-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-27-b-display-trigger-price-rtb-ask.sql (B-DISPLAY-TRIGGER-PRICE, row 3c, P7).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's RTB refresh writes both columns in its per-pass
-- UPDATE and the schema selects them, so a process still running that code would fail every refresh write and every
-- queue read once the columns are gone.
--
-- What is lost: the stored ask, its instant and its clock on queued rows. Nothing else reads them; queued signals,
-- their ranking and promotion are untouched.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE rtb_signals DROP COLUMN IF EXISTS last_priced_ask_clock;
ALTER TABLE rtb_signals DROP COLUMN IF EXISTS last_priced_ask_observed_at;
ALTER TABLE rtb_signals DROP COLUMN IF EXISTS last_priced_ask;

DELETE FROM _migrations WHERE name = '2026-12-27-b-display-trigger-price-rtb-ask.sql';

COMMIT;
