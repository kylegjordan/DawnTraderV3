-- B-DISPLAY-TRIGGER-PRICE (row 3c, #1152) Step 3, P7 / OBJ-4: the Ready to Buy row keeps the ask the refresh read.
-- Scope:     Claude Comms and Packages/Scope Files/B_DISPLAY_TRIGGER_PRICE_SCOPE.md (OBJ-4)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_DISPLAY_TRIGGER_PRICE_PRE_AUDIT.md (F-7, section 6, P7;
--            Step-2 PROCEED 1586557308190720106, r0.3b approval 1586557566031503411)
--
-- WHAT: rtb_signals.last_priced_ask, last_priced_ask_observed_at and last_priced_ask_clock. Each RTB refresh pass already
-- reads the live ask per signal (readRetirementAsk) for retirement and at-ask re-pricing, then discarded it. The pass now
-- stores the ask, the instant its age is measured from (the read instant minus its age) and the clock that age is on
-- ('venue' where the source carried the venue's own stamp, else 'receipt') in the PRICED arm of the per-pass
-- UPDATE it already issues: written only by the refresh, never by the queue upsert, never cleared. The Ready to Buy
-- table shows it as "Ask · age"; nothing in admission, ranking or promotion reads it.
-- NULL until a row's first priced pass after this deploy. Never back-filled.
-- Window safety: migrations run while the old app is still live. The old refresh UPDATE and the old queue insert name
-- neither column, so its writes are unaffected; both columns are nullable with no default (no table rewrite).
-- Outcome-neutral (KD-207): display only, no trading stream reads it.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-27-b-display-trigger-price-rtb-ask-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE rtb_signals ADD COLUMN IF NOT EXISTS last_priced_ask NUMERIC(20, 8);
ALTER TABLE rtb_signals ADD COLUMN IF NOT EXISTS last_priced_ask_observed_at TIMESTAMPTZ;
ALTER TABLE rtb_signals ADD COLUMN IF NOT EXISTS last_priced_ask_clock TEXT;
ALTER TABLE rtb_signals DROP CONSTRAINT IF EXISTS rtb_signals_last_priced_ask_clock_check;
ALTER TABLE rtb_signals ADD CONSTRAINT rtb_signals_last_priced_ask_clock_check
  CHECK (last_priced_ask_clock IS NULL OR last_priced_ask_clock IN ('venue', 'receipt'));

COMMENT ON COLUMN rtb_signals.last_priced_ask IS
  'B-DISPLAY-TRIGGER-PRICE (#1152) P7: the ask the last PRICED RTB refresh pass read for this row (the price the paper entry decision compares). Written only by the refresh, in the same UPDATE that sets last_priced_at and resets consecutive_unpriced_passes; never by the queue upsert; never cleared. When consecutive_unpriced_passes > 0 it is from an earlier pass and is not shown. Display only. NULL until the first priced pass after 2026-12-27.';
COMMENT ON COLUMN rtb_signals.last_priced_ask_observed_at IS
  'B-DISPLAY-TRIGGER-PRICE (#1152) P7: the instant last_priced_ask is aged from: the refresh read instant minus the ask''s age, never the pass clock. On the clock named in last_priced_ask_clock: the venue''s own stamp only where the source carried one, otherwise when DawnTrader received the quote (crypto book leg, xStock). Set together with last_priced_ask and last_priced_ask_clock, all three or none. NULL until the first priced pass after 2026-12-27.';
COMMENT ON COLUMN rtb_signals.last_priced_ask_clock IS
  'B-DISPLAY-TRIGGER-PRICE (#1152) P7, Langston F-2: which clock last_priced_ask_observed_at is on: venue (the venue''s own stamp, crypto ticker leg) or receipt (when DawnTrader received the quote: crypto book leg, xStock). Carried from the source; never inferred. Set together with the other two. NULL until the first priced pass after 2026-12-27.';

COMMIT;
