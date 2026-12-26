-- B-SYSTEM-CONTEXT-ROW-INVARIANT (row 2a0j, #1166) Step 3 P-1 — exactly one system_context row per trading mode,
-- enforced by the database (OBJ-2).
-- Scope:     Claude Comms and Packages/Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_SYSTEM_CONTEXT_ROW_INVARIANT_PRE_AUDIT.md (§2 F-3, §6 P-1, §9.1)
--
-- WHAT: system_context holds each mode's engine on/off flag and kill-switch fields; every reader takes "the" row for a
-- mode. Nothing has ever made it unique per mode: the 2025-10-23 global-engine refactor (37fe6a39e) deleted the old
-- per-user unique key and wrote none per mode, while the same day's directive seeded with ON CONFLICT (mode). This
-- migration (1) REFUSES if any mode already has more than one row — it never chooses which row survives; (2) seeds a
-- missing paper or live row with column defaults (is_engine_active = false, engine off); (3) adds
-- UNIQUE (trading_mode) as constraint system_context_trading_mode_key and drops the plain trading_mode index it
-- replaces. Rows for other enum values ('passive', 'learning' exist in the type) are left untouched.
--
-- RE-RUNNABLE (Langston Step-2 C-1): scripts/db-migrate.ts writes the _migrations ledger row as a separate statement
-- AFTER this file's COMMIT, so a commit-then-ledger failure re-runs this file against a database already in the
-- target state. The guard therefore accepts exactly two states — no non-primary unique rule, or exactly
-- system_context_trading_mode_key = UNIQUE (trading_mode) — and every change below is conditional. Any OTHER
-- non-primary unique rule means the database is not the one this was written against: stop rather than guess.
--
-- LOCKING: SHARE ROW EXCLUSIVE from the duplicate check to COMMIT, so no concurrent insert can slip a second row in
-- between the check and the constraint. lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does
-- not restart) instead of stalling engine writes.
--
-- BEFORE ANY RELEASE CONTAINING THIS FILE (PM, 1586501062037344338): R-1 (rows per mode) and R-2 (constraints) are
-- read on staging and recorded first — a duplicate there makes this file refuse and stops whichever deploy carries it.
--
-- Rollback: 2026-12-26-b-system-context-row-invariant-rollback.sql — CODE FIRST, then that file (its header says why).

BEGIN;

SET LOCAL lock_timeout = '5s';

LOCK TABLE system_context IN SHARE ROW EXCLUSIVE MODE;

DO $guard$
DECLARE
  dupes text;
  uniq  text[];
  def   text;
BEGIN
  SELECT string_agg(trading_mode::text || '=' || n::text, ', ' ORDER BY trading_mode::text) INTO dupes
    FROM (SELECT trading_mode, count(*) AS n FROM system_context GROUP BY trading_mode HAVING count(*) > 1) d;
  IF dupes IS NOT NULL THEN
    RAISE EXCEPTION 'B-SYSTEM-CONTEXT-ROW-INVARIANT P-1 refused: system_context has more than one row for a mode (%). Nothing was changed; a human must decide which row is authoritative.', dupes;
  END IF;

  SELECT array_agg(ic.relname::text ORDER BY ic.relname) INTO uniq
    FROM pg_index i
    JOIN pg_class ic ON ic.oid = i.indexrelid
   WHERE i.indrelid = 'public.system_context'::regclass
     AND i.indisunique AND NOT i.indisprimary;
  IF uniq IS NOT NULL AND uniq IS DISTINCT FROM ARRAY['system_context_trading_mode_key']::text[] THEN
    RAISE EXCEPTION 'B-SYSTEM-CONTEXT-ROW-INVARIANT P-1 refused: expected no non-primary unique rule on system_context, or exactly system_context_trading_mode_key; found %', uniq;
  END IF;
  IF uniq IS NOT NULL THEN
    SELECT pg_get_constraintdef(c.oid) INTO def
      FROM pg_constraint c
     WHERE c.conrelid = 'public.system_context'::regclass AND c.conname = 'system_context_trading_mode_key';
    IF def IS DISTINCT FROM 'UNIQUE (trading_mode)' THEN
      RAISE EXCEPTION 'B-SYSTEM-CONTEXT-ROW-INVARIANT P-1 refused: system_context_trading_mode_key is %, expected the constraint UNIQUE (trading_mode)', def;
    END IF;
  END IF;
END $guard$;

INSERT INTO system_context (trading_mode)
SELECT v.m
  FROM (VALUES ('paper'::trading_mode), ('live'::trading_mode)) AS v(m)
 WHERE NOT EXISTS (SELECT 1 FROM system_context s WHERE s.trading_mode = v.m);

DO $key$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint
                  WHERE conrelid = 'public.system_context'::regclass AND conname = 'system_context_trading_mode_key') THEN
    ALTER TABLE system_context ADD CONSTRAINT system_context_trading_mode_key UNIQUE (trading_mode);
  END IF;
END $key$;

DROP INDEX IF EXISTS system_context_trading_mode_idx;

DO $check$
DECLARE
  n_paper int;
  n_live  int;
  def     text;
BEGIN
  SELECT count(*) FILTER (WHERE trading_mode = 'paper'), count(*) FILTER (WHERE trading_mode = 'live')
    INTO n_paper, n_live FROM system_context;
  IF n_paper <> 1 OR n_live <> 1 THEN
    RAISE EXCEPTION 'B-SYSTEM-CONTEXT-ROW-INVARIANT P-1: after the change paper=% live=% rows, expected exactly 1 each', n_paper, n_live;
  END IF;
  SELECT pg_get_constraintdef(c.oid) INTO def
    FROM pg_constraint c
   WHERE c.conrelid = 'public.system_context'::regclass AND c.conname = 'system_context_trading_mode_key';
  IF def IS DISTINCT FROM 'UNIQUE (trading_mode)' THEN
    RAISE EXCEPTION 'B-SYSTEM-CONTEXT-ROW-INVARIANT P-1: after the change system_context_trading_mode_key is %, expected UNIQUE (trading_mode)', def;
  END IF;
END $check$;

COMMIT;
