-- B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P15 — an open position's key carries its asset class (OBJ-5).
-- Scope:     Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_SYMBOL_CLASS_IDENTITY_PRE_AUDIT.md (§9, P15)
--
-- WHAT: active_open_positions' one uniqueness rule moves from `unique_symbol_mode (symbol, mode)` to
-- `unique_symbol_class_mode (symbol, asset_class, mode)`. A coin and an xStock can share a ticker (DASH/USD is Dash and
-- DoorDash); under the old key whichever opened first held the ticker's only slot and the other could never open.
-- One position per instrument per mode is unchanged — the instrument is now (symbol, asset_class), not the symbol alone.
--
-- WHY asset_class IS SAFE IN A KEY: it is NOT NULL with no default (2026-11-13-b-close-writer-costs-drop-defaults.sql)
-- and every writer states it. A nullable column in a UNIQUE rule would let NULL rows duplicate freely, so the guard
-- below refuses unless the column is still NOT NULL.
-- NO DATA CHANGES: the new rule is strictly weaker than the old one, so every row that satisfied (symbol, mode)
-- satisfies (symbol, asset_class, mode). No backfill, no default.
--
-- REFUSES unless the table's non-primary uniqueness rules are EXACTLY `unique_symbol_mode` = UNIQUE (symbol, mode)
-- (measured on staging 2026-12-02 by dt-sql: pkey + unique_symbol_mode only; CI builds the same set through
-- 2026-11-05-b-close-writer-costs-open-positions-mode.sql). A different set means the database is not the one this was
-- written against — stop rather than guess.
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling opens
-- behind an ACCESS EXCLUSIVE lock (the B-CLOSE-WRITER-COSTS rider (i) form).
-- Rollback: 2026-12-02-b-symbol-class-identity-open-positions-key-rollback.sql — CODE FIRST, then that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  uniq    text[];
  def     text;
  class_not_null boolean;
BEGIN
  SELECT array_agg(ic.relname::text ORDER BY ic.relname) INTO uniq
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
   WHERE i.indrelid = 'public.active_open_positions'::regclass
     AND i.indisunique AND NOT i.indisprimary;
  IF uniq IS DISTINCT FROM ARRAY['unique_symbol_mode']::text[] THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 refused: expected exactly one non-primary unique rule (unique_symbol_mode) on active_open_positions, found %', uniq;
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.active_open_positions'::regclass AND c.conname = 'unique_symbol_mode';
  IF def IS DISTINCT FROM 'UNIQUE (symbol, mode)' THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 refused: unique_symbol_mode is %, expected UNIQUE (symbol, mode)', def;
  END IF;
  SELECT a.attnotnull INTO class_not_null
    FROM pg_attribute a
   WHERE a.attrelid = 'public.active_open_positions'::regclass AND a.attname = 'asset_class' AND NOT a.attisdropped;
  IF class_not_null IS DISTINCT FROM true THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15 refused: active_open_positions.asset_class must be NOT NULL to sit in a unique key (attnotnull=%)', class_not_null;
  END IF;
END $guard$;

ALTER TABLE active_open_positions DROP CONSTRAINT unique_symbol_mode;
ALTER TABLE active_open_positions ADD CONSTRAINT unique_symbol_class_mode UNIQUE (symbol, asset_class, mode);

DO $check$
DECLARE
  uniq text[];
  def  text;
BEGIN
  SELECT array_agg(ic.relname::text ORDER BY ic.relname) INTO uniq
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
   WHERE i.indrelid = 'public.active_open_positions'::regclass
     AND i.indisunique AND NOT i.indisprimary;
  IF uniq IS DISTINCT FROM ARRAY['unique_symbol_class_mode']::text[] THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15: after the swap the unique set is %, expected exactly unique_symbol_class_mode', uniq;
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.active_open_positions'::regclass AND c.conname = 'unique_symbol_class_mode';
  IF def IS DISTINCT FROM 'UNIQUE (symbol, asset_class, mode)' THEN
    RAISE EXCEPTION 'B-SYMBOL-CLASS-IDENTITY P15: unique_symbol_class_mode is %, expected UNIQUE (symbol, asset_class, mode)', def;
  END IF;
END $check$;

COMMIT;
