-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-13-b-vts-replay-gaps-open-trade-wait.sql (B-VTS-REPLAY-GAPS, #1265, P-1.4).
--
-- ORDER: DEPLOY THE PREVIOUS SHA FIRST, then run this. The batch's nightly replay reads
-- ablation_framework.b67_0_open_trade_wait_days with no default; with the code still deployed, deleting the row
-- makes every night skip VTS scoring and raise ablation-open-trade-wait-constant-missing.
-- What is lost: the one setting row. Nothing else.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DELETE FROM module_constants
 WHERE module_name = 'ablation_framework' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
   AND constant_name = 'b67_0_open_trade_wait_days';

DELETE FROM _migrations WHERE name = '2026-12-13-b-vts-replay-gaps-open-trade-wait.sql';

DO $check$
DECLARE
  n int;
BEGIN
  SELECT count(*) INTO n FROM module_constants
   WHERE module_name = 'ablation_framework' AND constant_name = 'b67_0_open_trade_wait_days';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS rollback: % ablation_framework row(s) for b67_0_open_trade_wait_days remain', n;
  END IF;
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-13-b-vts-replay-gaps-open-trade-wait.sql';
  IF n <> 0 THEN
    RAISE EXCEPTION 'B-VTS-REPLAY-GAPS rollback: the forward migration is still recorded in _migrations';
  END IF;
END $check$;

COMMIT;
