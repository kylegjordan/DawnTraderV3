-- B-TRADE-RECORD-JOINABILITY (row 114, #617) Step 3 part 2, P1: the alternates row names its parent open trade.
-- Scope:     Claude Comms and Packages/Scope Files/B_TRADE_RECORD_JOINABILITY_SCOPE.md (OBJ-1)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_TRADE_RECORD_JOINABILITY_PRE_AUDIT.md (P1, sections 2.1 and 2.5,
--            deltas 5-7; Step-2 PROCEED 1585400963236364460)
--
-- WHAT: exit_strategy_alternates.parent_open_trade_id, the open trade's id (vts_open_trades.id). The row's trade_id is
-- rebuilt from symbol and exit time at close (vts-service.ts persistRealPriceTrade), so it never equals the open id and
-- the 12 alternates rows of a VTS close could not be joined to the trade that opened them (#617). persistExits writes
-- this column from the open id it already holds (ReplayContext.vtsOpenTradeId).
-- NULL for paper replays and for every row written before this column. Never back-filled.
-- No index (delta 6): migrations run while the old app is still live, so a plain CREATE INDEX would block its inserts.
-- Window safety (section 2.5): the old code's insert names no parent_open_trade_id, so its rows land NULL, which is valid.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-24-b-trade-record-joinability-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE exit_strategy_alternates ADD COLUMN IF NOT EXISTS parent_open_trade_id TEXT;

COMMENT ON COLUMN exit_strategy_alternates.parent_open_trade_id IS
  'B-TRADE-RECORD-JOINABILITY (#617): the open trade id (vts_open_trades.id) of the VTS close this row replays. NULL for paper replays and for every row written before 2026-12-24. Never back-filled. A non-NULL value with no matching vts_open_trades row older than that table''s retention is a swept parent, not a broken key.';

COMMIT;
