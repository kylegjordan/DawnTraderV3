-- B-RECORDER-BOOT-SET (row 118, #1072) Step 3, P1: the crypto recorder's boot record.
-- Scope:     Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_RECORDER_BOOT_SET_PRE_AUDIT.md (P1; Langston Step-1 S1/S2,
--            Step-2 PROCEED 1585109157839896607)
--
-- WHAT: crypto_recorder_boots, one row per process boot of the crypto spot recorder: the coins it started with (sorted),
-- their count and sha256, and why it did or did not start. With crypto_universe_refresh_runs (each run's dropped and
-- added) this rebuilds the recorder's population at any instant since this deploy (scripts/crypto-recorder-population.sql).
-- Before this table every restart broke that chain: 6 of 6 restart days left a residual, 20 of 20 quiet days left none
-- (pre-audit §3.5).
--
-- WHY A SEPARATE TABLE (Langston S2): crypto_universe_refresh_runs' previous row feeds four refresh decisions, and a boot
-- row there would change them. No retention lane: a handful of rows a day.
--
-- The CHECKs mirror the writer (crypto-recorder-boot-record.ts): a not_started row names its reason and no other row does;
-- a started row holds at least one coin; empty and not_started rows hold none; the count matches the list.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-23-b-recorder-boot-set-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.crypto_recorder_boots') IS NOT NULL THEN
    RAISE EXCEPTION 'B-RECORDER-BOOT-SET refused: crypto_recorder_boots already exists';
  END IF;
END $guard$;

CREATE TABLE crypto_recorder_boots (
  id                  uuid             PRIMARY KEY DEFAULT gen_random_uuid(),
  boot_id             uuid             NOT NULL,
  booted_at           timestamptz(6)   NOT NULL,
  process_started_at  timestamptz(6)   NOT NULL,
  build_sha           text,
  outcome             text             NOT NULL,
  not_started_reason  text,
  error               text,
  symbols             jsonb            NOT NULL,
  symbol_count        integer          NOT NULL,
  symbols_sha256      text             NOT NULL,
  pinned_extra        jsonb            NOT NULL,
  pins_read_ok        boolean,
  batches             jsonb,
  floor_usd           double precision,
  shard_size          integer,
  shard_count         integer,
  CONSTRAINT crypto_recorder_boots_outcome_chk CHECK (outcome IN ('started', 'empty', 'not_started')),
  CONSTRAINT crypto_recorder_boots_reason_chk  CHECK (
    -- IS NOT NULL is load-bearing: a NULL reason makes "IN (...)" NULL, and a CHECK that evaluates NULL PASSES.
    (outcome = 'not_started' AND not_started_reason IS NOT NULL
       AND not_started_reason IN ('capture_disabled', 'start_threw'))
    OR (outcome <> 'not_started' AND not_started_reason IS NULL)),
  CONSTRAINT crypto_recorder_boots_symbols_chk CHECK (
    jsonb_typeof(symbols) = 'array' AND jsonb_array_length(symbols) = symbol_count
    AND ((outcome = 'started' AND symbol_count > 0) OR (outcome <> 'started' AND symbol_count = 0))),
  CONSTRAINT crypto_recorder_boots_sha_chk     CHECK (symbols_sha256 ~ '^[0-9a-f]{64}$'),
  CONSTRAINT crypto_recorder_boots_boot_id_unique UNIQUE (boot_id)
);

DO $check$
DECLARE
  n_cons int;
BEGIN
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.crypto_recorder_boots'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 5 THEN
    RAISE EXCEPTION 'B-RECORDER-BOOT-SET: expected 5 check/unique constraints on crypto_recorder_boots, found %', n_cons;
  END IF;
END $check$;

COMMIT;
