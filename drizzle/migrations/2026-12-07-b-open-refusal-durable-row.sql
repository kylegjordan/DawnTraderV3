-- B-OPEN-REFUSAL-DURABLE-ROW (row 8a, #1083) Step 3 P6 + P8, migration 2 of 2: the durable open-attempt row.
-- Scope:     Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_OPEN_REFUSAL_DURABLE_ROW_PRE_AUDIT.md (§10, §13; §18)
--
-- WHAT, two changes:
--   1. execution_attempt_audit gains 13 columns. ALL NULLABLE, NO DEFAULT, NO BACKFILL: a row written before this deploy
--      reads NULL in each, never a fabricated value, and a nullable column with no default is a catalogue change only
--      (no table rewrite). The batch writes one row per committed promotion from ONE site, the promotion choke point
--      (active-execution-engine.ts, recordPromotionAttemptRow):
--        open_fail_stage   text     the OpenOutcome stage of a non-open, or OPEN_THREW when the open threw
--        stage_kind        text     the gate's typed refusal token where the stage carries one
--        attempted         boolean  did checkGuardrailRisk count an attempt; NULL = unknowable (a throw escaped)
--        rtb_row_id        text     the rtb_signals row the promotion claimed — the per-opportunity key
--        promotion_verdict text     the verdict handed to finalizePromotion
--        finalize_result   text     what finalizePromotion returned; NULL when it threw
--        asset_class       text     the signal's carried class stamp; NULL when it carried none
--        error_text        text     the thrown message on OPEN_THREW
--        frame_age_ms      bigint   xStock depth/liveness/freshness refusals only: now − last equities frame
--        update_age_ms     bigint   … now − the symbol's last ticker UPDATE receipt
--        cohort_t          integer  … symbols updated in the trailing 60 s; NULL until the count is warm
--        cohort_warm       boolean  … has a full 60 s passed since the first update frame this process
--        feed_read_enabled boolean  … book-state feed_read_enabled at the refusal
--   2. Seeds data_lifecycle.execution_attempt_audit.hot_retention_days = 45 (jsonb NUMBER, scope '*'), read with no code
--      default by the B75 retention sweep for the plain-lane registration this batch adds (archive: true — export to
--      warm, then delete). BASIS (pre-audit §10, Langston condition 2): sized to the capture cadence of
--      scripts/analysis/paper_standard/s5_query.sql (run at least every 14 days, union de-duplicated on rtb_row_id), not
--      to a paper window — 45 days is three capture intervals, so two missed captures in a row lose nothing. A
--      registered table with no constant ABORTS THE WHOLE NIGHT'S SWEEP, so the seed lands before the registration code
--      (dt-deploy runs db:migrate before the restart). ON CONFLICT DO NOTHING keeps a hand-set value; the check below
--      refuses unless what is stored is a positive jsonb number at scope '*' and exactly one row exists for the name.
--
-- Requires migration 1 (2026-12-07-b-open-refusal-enum.sql) applied first; MANIFEST.txt orders it so.
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-07-b-open-refusal-durable-row-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

ALTER TABLE execution_attempt_audit
  ADD COLUMN open_fail_stage   text,
  ADD COLUMN stage_kind        text,
  ADD COLUMN attempted         boolean,
  ADD COLUMN rtb_row_id        text,
  ADD COLUMN promotion_verdict text,
  ADD COLUMN finalize_result   text,
  ADD COLUMN asset_class       text,
  ADD COLUMN error_text        text,
  ADD COLUMN frame_age_ms      bigint,
  ADD COLUMN update_age_ms     bigint,
  ADD COLUMN cohort_t          integer,
  ADD COLUMN cohort_warm       boolean,
  ADD COLUMN feed_read_enabled boolean;

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'execution_attempt_audit.hot_retention_days', '45'::jsonb,
        'b-open-refusal-durable-row')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cols int;
  n_seed int;
  n_enum int;
  v      jsonb;
BEGIN
  SELECT count(*) INTO n_enum
    FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
   WHERE t.typname = 'execution_decision' AND e.enumlabel = 'REFUSED';
  IF n_enum <> 1 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW: execution_decision lacks REFUSED — run 2026-12-07-b-open-refusal-enum.sql first';
  END IF;
  SELECT count(*) INTO n_cols
    FROM pg_attribute
   WHERE attrelid = 'public.execution_attempt_audit'::regclass AND NOT attisdropped
     AND attname IN ('open_fail_stage', 'stage_kind', 'attempted', 'rtb_row_id', 'promotion_verdict', 'finalize_result',
                     'asset_class', 'error_text', 'frame_age_ms', 'update_age_ms', 'cohort_t', 'cohort_warm',
                     'feed_read_enabled');
  IF n_cols <> 13 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW: expected 13 new columns on execution_attempt_audit, found %', n_cols;
  END IF;
  SELECT count(*) INTO n_seed
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'execution_attempt_audit.hot_retention_days';
  IF n_seed <> 1 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW: expected exactly one data_lifecycle row for execution_attempt_audit.hot_retention_days, found %', n_seed;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'execution_attempt_audit.hot_retention_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-OPEN-REFUSAL-DURABLE-ROW: execution_attempt_audit.hot_retention_days at scope * must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
