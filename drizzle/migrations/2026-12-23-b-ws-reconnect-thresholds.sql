-- B-WS-RECONNECT-BACKOFF-RESET (#1209, sprint row 3a2) — the Feed Integrity Monitor's two reconnect cutoffs move off
-- process environment defaults (FEED_WARNING_RECONNECTS || '3', FEED_CRITICAL_RECONNECTS || '5') into governed rows.
-- Scope:     Claude Comms and Packages/Scope Files/B_WS_RECONNECT_BACKOFF_RESET_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_WS_RECONNECT_BACKOFF_RESET_PRE_AUDIT.md (Langston PROCEED
--            1585074823615483975, findings A2/A5, plan item 1)
--
-- The monitor reads exactly (feed_health, exchange '*', crypto_spot, strategy '*', regime '*') for each name from the one
-- class rowset, requires both values to be safe integers with 1 <= warning < critical, and reports the reconnect term
-- NOT GRADED otherwise (no environment default, no wildcard-class fallback, no mixing of contexts). An ungraded term
-- holds the healthy-cycle clear of feed alert episodes and raises one crew alert (pre-audit A4/A6, Langston Ask C).
--
-- Additive only: no schema change, no update or delete of any existing row. The seven existing feed_health rows
-- (crypto_spot warning_age_ms, critical_age_ms, recorder_live_window_ms, recorder_live_share_floor; xstock_spot
-- warning_age_ms, critical_age_ms, warmup_grace_ms) are untouched. A pre-existing row for either name at the exact key
-- is KEPT (ON CONFLICT DO NOTHING) if it is a usable pair, and the migration REFUSES (rolls back) if it is not.
--
-- DERIVATION: 3 and 5 are the values the running build applies today (the environment defaults; neither variable is
-- set on staging per the pre-audit's legacy-value read, which is re-checked before install — plan item 4). This batch
-- moves the authority, it does not change the numbers.

BEGIN;

INSERT INTO module_constants
  (module_name, constant_name, value, asset_class, exchange, regime, strategy, updated_at, updated_by)
VALUES
  ('feed_health', 'warning_reconnects',  '3'::jsonb, 'crypto_spot', '*', '*', '*', NOW(), 'b-ws-reconnect-backoff-reset'),
  ('feed_health', 'critical_reconnects', '5'::jsonb, 'crypto_spot', '*', '*', '*', NOW(), 'b-ws-reconnect-backoff-reset')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

-- Read back the two exact rows and refuse anything the monitor would not grade on.
DO $$
DECLARE
  w jsonb;
  c jsonb;
  others integer;
BEGIN
  SELECT value INTO w FROM module_constants
   WHERE module_name = 'feed_health' AND constant_name = 'warning_reconnects'
     AND asset_class = 'crypto_spot' AND exchange = '*' AND strategy = '*' AND regime = '*';
  SELECT value INTO c FROM module_constants
   WHERE module_name = 'feed_health' AND constant_name = 'critical_reconnects'
     AND asset_class = 'crypto_spot' AND exchange = '*' AND strategy = '*' AND regime = '*';
  IF w IS NULL OR c IS NULL THEN
    RAISE EXCEPTION 'B-WS-RECONNECT-BACKOFF-RESET: exact reconnect row missing after insert (warning %, critical %)', w, c;
  END IF;
  IF jsonb_typeof(w) <> 'number' OR jsonb_typeof(c) <> 'number' THEN
    RAISE EXCEPTION 'B-WS-RECONNECT-BACKOFF-RESET: reconnect rows must be JSON numbers (warning %, critical %)', w, c;
  END IF;
  IF (w #>> '{}')::numeric <> trunc((w #>> '{}')::numeric) OR (c #>> '{}')::numeric <> trunc((c #>> '{}')::numeric)
     OR (w #>> '{}')::numeric > 9007199254740991 OR (c #>> '{}')::numeric > 9007199254740991 THEN
    RAISE EXCEPTION 'B-WS-RECONNECT-BACKOFF-RESET: reconnect rows must be safe integers (warning %, critical %)', w, c;
  END IF;
  IF NOT (1 <= (w #>> '{}')::numeric AND (w #>> '{}')::numeric < (c #>> '{}')::numeric) THEN
    RAISE EXCEPTION 'B-WS-RECONNECT-BACKOFF-RESET: reconnect rows must satisfy 1 <= warning < critical (warning %, critical %)', w, c;
  END IF;
  IF (w #>> '{}')::numeric <> 3 OR (c #>> '{}')::numeric <> 5 THEN
    RAISE NOTICE 'B-WS-RECONNECT-BACKOFF-RESET: a pre-existing usable pair (warning %, critical %) was KEPT; route it for review', w, c;
  END IF;
  SELECT count(*) INTO others FROM module_constants
   WHERE module_name = 'feed_health' AND constant_name IN ('warning_reconnects', 'critical_reconnects')
     AND NOT (asset_class = 'crypto_spot' AND exchange = '*' AND strategy = '*' AND regime = '*');
  IF others > 0 THEN
    RAISE NOTICE 'B-WS-RECONNECT-BACKOFF-RESET: % reconnect row(s) at another key exist; the monitor ignores them; route for review', others;
  END IF;
END $$;

COMMIT;
