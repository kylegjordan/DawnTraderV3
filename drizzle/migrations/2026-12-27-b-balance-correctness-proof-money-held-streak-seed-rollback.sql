-- ROLLBACK for 2026-12-27-b-balance-correctness-proof-money-held-streak-seed.sql (B-BALANCE-CORRECTNESS-PROOF, #614).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's code lists money_held on the B72 boot prefetch,
-- which REFUSES BOOT when the module has zero rows; removing the row before the previous sha serves would make the
-- next restart fail. Under the previous sha the threshold read throws and the page fires on the first refusal
-- (louder, never silent), which is that sha's designed behaviour.
-- Removing the ledger row is part of the rollback, so a later re-apply runs.

BEGIN;

SET LOCAL lock_timeout = '5s';

DELETE FROM module_constants
 WHERE module_name = 'money_held' AND constant_name = 'refusal_alert_streak'
   AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*';

DELETE FROM _migrations WHERE name = '2026-12-27-b-balance-correctness-proof-money-held-streak-seed.sql';

DO $check$
DECLARE
  n int;
BEGIN
  -- Counts the same global row the DELETE removes (Langston nit): a scoped row the forward migration never created is
  -- not this rollback's to refuse on.
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'money_held' AND constant_name = 'refusal_alert_streak'
     AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-BALANCE-CORRECTNESS-PROOF rollback: % global money_held.refusal_alert_streak row(s) remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-27-b-balance-correctness-proof-money-held-streak-seed.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-BALANCE-CORRECTNESS-PROOF rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
