-- B-OUTCOME-CORPUS-CAPTURE (row 103, MASTER_PLAN §2 item 6, KD-215) Step 3, P4e: the outcome-corpus capture ledger.
-- Scope:     Claude Comms and Packages/Scope Files/B_OUTCOME_CORPUS_CAPTURE_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_OUTCOME_CORPUS_CAPTURE_PRE_AUDIT.md (P4e; Langston's Step-2
--            clearance condition r3: a SIBLING table, not a reuse of refusal_capture_ledger)
--
-- WHAT: outcome_corpus_capture_ledger, one row per site per closed minute, counting what the outcome-corpus capture
-- attempted, queued, wrote and lost, so a dropped exit record or a failed closed-trade merge is visible instead of
-- reading as a trade that never closed. Three sites (server/services/data-archive/outcome-corpus-ledger.ts):
--   EXIT_ARCHIVE_VTS     exit_decision_archive rows from the VTS (source 'vts-runner')
--   EXIT_ARCHIVE_ENGINE  exit_decision_archive rows from the active execution engine (source 'active-execution-engine')
--   CLOSED_TRADE_MERGE   the at-open inputs merged onto the closed paper trade's metadata
-- Written insert-once (ON CONFLICT (minute_start, site) DO NOTHING). The id column exists for the B75 plain retention
-- lane, which deletes by id in timestamp order.
--
-- WHY NOT refusal_capture_ledger: its refusal_ledger_site_chk admits only the four refusal sites, its
-- refusal_ledger_complete_chk is written in refusal terms (missing signal id, missing stamp), and its writer's
-- RefusalSite union is closed. Widening all three would make one table mean two things.
--
-- complete_chk mirrors the writer's rule (buildOutcomeLedgerRows): a row may call itself complete only when every
-- attempt was written or deliberately skipped, nothing was lost or pending, the archive kill switch turned nothing
-- away, and the process was up for the whole minute.
--
-- Seeds data_lifecycle 'outcome_corpus_capture_ledger.hot_retention_days' = 30 (a jsonb NUMBER, scope '*'), which the
-- B75 retention sweep reads for the plain-lane registration this batch adds (archive: true — export to warm, then
-- delete). A missing constant aborts the WHOLE night's sweep, so this seed must land before the registration code
-- (dt-deploy runs db:migrate before the restart). ON CONFLICT DO NOTHING keeps a hand-set value; the check below
-- then refuses unless what is stored is a positive jsonb number.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-14-b-outcome-corpus-capture-ledger-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.outcome_corpus_capture_ledger') IS NOT NULL THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE refused: outcome_corpus_capture_ledger already exists';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE refused: module_constants does not exist';
  END IF;
END $guard$;

CREATE TABLE outcome_corpus_capture_ledger (
  id                bigserial   PRIMARY KEY,
  minute_start      timestamptz NOT NULL,
  site              text        NOT NULL,
  attempted         integer     NOT NULL,
  enqueued          integer     NOT NULL,
  written           integer     NOT NULL,
  lost_overflow     integer     NOT NULL,
  lost_flush        integer     NOT NULL,
  lost_write        integer     NOT NULL,
  skipped_empty     integer     NOT NULL,
  kill_switch_off   integer     NOT NULL,
  pending_at_close  integer     NOT NULL,
  partial_minute    boolean     NOT NULL,
  complete          boolean     NOT NULL,
  closed_at         timestamptz NOT NULL,
  CONSTRAINT outcome_ledger_site_chk     CHECK (site IN ('EXIT_ARCHIVE_VTS', 'EXIT_ARCHIVE_ENGINE', 'CLOSED_TRADE_MERGE')),
  CONSTRAINT outcome_ledger_counts_chk   CHECK (attempted >= 0 AND enqueued >= 0 AND written >= 0 AND lost_overflow >= 0
                                                AND lost_flush >= 0 AND lost_write >= 0 AND skipped_empty >= 0
                                                AND kill_switch_off >= 0 AND pending_at_close >= 0),
  -- complete is the writer's verdict; the table refuses a row that calls itself complete while showing a loss.
  CONSTRAINT outcome_ledger_complete_chk CHECK (NOT complete OR (written + skipped_empty = attempted
                                                AND lost_overflow = 0 AND lost_flush = 0 AND lost_write = 0
                                                AND kill_switch_off = 0 AND pending_at_close = 0
                                                AND NOT partial_minute)),
  CONSTRAINT outcome_ledger_minute_site_uniq UNIQUE (minute_start, site)
);

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'outcome_corpus_capture_ledger.hot_retention_days', '30'::jsonb,
        'b-outcome-corpus-capture')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cons int;
  v      jsonb;
  n_seed int;
BEGIN
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.outcome_corpus_capture_ledger'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 4 THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE: expected 4 check/unique constraints on outcome_corpus_capture_ledger, found %', n_cons;
  END IF;
  SELECT count(*) INTO n_seed
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'outcome_corpus_capture_ledger.hot_retention_days';
  IF n_seed <> 1 THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE: expected exactly one data_lifecycle row for outcome_corpus_capture_ledger.hot_retention_days, found % (a narrow-scope row would mint the sweep''s narrow-scope alert)', n_seed;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'outcome_corpus_capture_ledger.hot_retention_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-OUTCOME-CORPUS-CAPTURE: outcome_corpus_capture_ledger.hot_retention_days at scope * must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
