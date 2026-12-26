-- ═════════════════════════════════════════════════════════════════════════════
-- ROLLBACK for 2026-12-26-b-system-context-row-invariant.sql (B-SYSTEM-CONTEXT-ROW-INVARIANT P-1, #1166).
-- Operator use only; scripts/db-migrate.ts skips files named *-rollback.sql. Not in MANIFEST.txt.
--
-- ⛔ ORDER: REVERT THE CODE FIRST, THEN RUN THIS FILE (Langston Step-2 C-3).
-- While the B-SYSTEM-CONTEXT-ROW-INVARIANT code is deployed, the boot check (server/startup/invariants.ts,
-- assertSystemContextRows) treats a missing unique key on system_context.trading_mode as a broken guarantee and
-- REFUSES TO START THE APP (exit 1). Running this file under that code makes the next restart fail. Deploy the
-- previous code, confirm it serves, then run this file.
--
-- WHAT IT UNDOES: drops system_context_trading_mode_key and re-creates the plain system_context_trading_mode_idx.
-- WHAT IT LEAVES: any paper or live row the forward file seeded. Removing a mode's row is never safe — every engine
-- start, stop and kill-switch engine-off write for that mode depends on it — so the seed is not reversed.
-- ═════════════════════════════════════════════════════════════════════════════

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE system_context DROP CONSTRAINT IF EXISTS system_context_trading_mode_key;
CREATE INDEX IF NOT EXISTS system_context_trading_mode_idx ON system_context USING btree (trading_mode);

COMMIT;
