-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-02-b-symbol-class-identity-open-positions-key.sql (B-SYMBOL-CLASS-IDENTITY P15).
--
-- ORDER: roll back the CODE FIRST, then run this. The pre-P15 code catches any 23505 and reads its winner by
-- (symbol, mode), so it runs safely against either key; the P15 code accepts only unique_symbol_class_mode as a
-- dedup signal and would re-throw on the restored unique_symbol_mode.
--
-- REFUSES (raises) while any (symbol, mode) pair holds more than one open position — i.e. a coin and an xStock on one
-- ticker are both open. Restoring unique_symbol_mode would fail on that data anyway; the guard names the pairs. Close
-- one side of each pair first: this rollback never deletes a position.
-- Removing the ledger row is part of the rollback, so a later re-apply runs: DELETE FROM _migrations below.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  pairs text;
BEGIN
  SELECT string_agg(symbol || '/' || mode::text || ' x' || n::text, ', ' ORDER BY symbol, mode) INTO pairs
    FROM (SELECT symbol, mode, count(*) AS n FROM active_open_positions GROUP BY symbol, mode HAVING count(*) > 1) d;
  IF pairs IS NOT NULL THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 rollback refused: these (symbol, mode) pairs hold more than one open position (one per asset class): %', pairs;
  END IF;
END $guard$;

ALTER TABLE active_open_positions DROP CONSTRAINT unique_symbol_class_mode;
ALTER TABLE active_open_positions ADD CONSTRAINT unique_symbol_mode UNIQUE (symbol, mode);

DELETE FROM _migrations WHERE name = '2026-12-02-b-symbol-class-identity-open-positions-key.sql';

DO $check$
DECLARE
  n    int;
  uniq text[];
BEGIN
  SELECT count(*) INTO n FROM _migrations WHERE name = '2026-12-02-b-symbol-class-identity-open-positions-key.sql';
  IF n <> 0 THEN RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 rollback: the forward migration is still recorded in _migrations'; END IF;
  SELECT array_agg(ic.relname::text ORDER BY ic.relname) INTO uniq
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
   WHERE i.indrelid = 'public.active_open_positions'::regclass
     AND i.indisunique AND NOT i.indisprimary;
  IF uniq IS DISTINCT FROM ARRAY['unique_symbol_mode']::text[] THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 rollback: the unique set is %, expected exactly unique_symbol_mode', uniq;
  END IF;
END $check$;

COMMIT;
