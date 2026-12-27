-- B-BALANCE-CORRECTNESS-PROOF (row 87a, #614) Step 3, P3: each mirror re-anchor keeps the reading it was taken from.
-- Scope:     Claude Comms and Packages/Scope Files/B_BALANCE_CORRECTNESS_PROOF_SCOPE.md (OBJ-1, invariant I4)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_BALANCE_CORRECTNESS_PROOF_PRE_AUDIT.md (A-2, P3)
--
-- WHAT: portfolio_anchor_events.mirror_snapshot, nullable jsonb — { mirrorBalanceUsd, breakdown, fetchedAt } from the
-- Kraken mirror read that set new_balance. reanchorToLive (portfolio-anchor-service.ts) held this in hand, quoted the
-- figure in an alert and dropped it, so a later proof could not check an anchor against the account it mirrors.
-- Written ONLY by reanchorToLive. NULL for start_new, the launch_snap bootstrap, measurement_override and paper resets,
-- and for every row written before this column. Never back-filled. The ledger stays append-only: nothing updates it.
-- Window safety: the old code's insert names no mirror_snapshot, so its rows land NULL, which is valid.
-- No index: nothing filters on it.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-27-b-balance-correctness-proof-mirror-snapshot-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE portfolio_anchor_events ADD COLUMN IF NOT EXISTS mirror_snapshot JSONB;

COMMENT ON COLUMN portfolio_anchor_events.mirror_snapshot IS
  'B-BALANCE-CORRECTNESS-PROOF (#614) I4: the Kraken mirror reading behind new_balance — {mirrorBalanceUsd, breakdown, fetchedAt}. Written only by reanchorToLive. NULL on every other reason path and on every row before 2026-12-27; never back-filled.';

COMMIT;
