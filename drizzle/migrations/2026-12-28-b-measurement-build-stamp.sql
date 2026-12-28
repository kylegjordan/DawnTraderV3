-- B-MEASUREMENT-BUILD-STAMP (row 5i / plan row 5h4, KD-284) Step 3, P-5: process_boots + writer_boot_id.
-- Scope:     Claude Comms and Packages/Scope Files/B_MEASUREMENT_BUILD_STAMP_SCOPE.md (OBJ-1, OBJ-2)
-- Pre-audit: Claude Comms and Packages/Scope Files/B_MEASUREMENT_BUILD_STAMP_PRE_AUDIT.md (A-2.1 to A-2.7, P-5;
--            Step-2 PROCEED at 420b4cc71, confirmed at 57bbb8f18)
--
-- WHAT:
--   1. process_boots: one row per process boot (the app server, kind 'server') or per script run (kind
--      'script:<name>'), keyed by the boot id the process mints locally at start (server/core/process-identity.ts,
--      server/core/script-identity.ts). It holds the build sha, pid, process start and, for a script, whether its
--      checkout was dirty. A reader joins a record's writer_boot_id to it to learn which build wrote the record.
--   2. writer_boot_id uuid on every table in ADDED_TABLES (server/core/build-stamp-population.ts, the ONE list; its test
--      reads this file and fails if the two disagree). Nullable, NO default: every writer states it (A-2.6), and rows
--      written before this release stay NULL, which is what they are (unknown writer), never a guessed boot.
--   2a. writer_boot(uuid) (P-7): a study query's one-call lookup from a record's writer_boot_id to its process_boots
--      row. A function, not per-table views: a view over a population table would freeze its column list and block
--      every later DROP COLUMN or ALTER TYPE on 27 tables (pre-audit §0 item 7).
--   3. Post-conditions RAISE unless every table in ADDED_TABLES and CARRIED_TABLES has writer_boot_id as uuid, the added
--      ones nullable with no default, and process_boots has its key and checks.
--
-- WHY THIS SHAPE (A-2.3): one 16-byte uuid per row instead of two text columns; the process mints it with no database
-- round trip, so a writer can stamp before its process_boots row lands.
--
-- LOCKING: ADD COLUMN with no default is a catalog-only change (no table rewrite, PostgreSQL 11+; partitioned parents
-- propagate to every child). It still takes ACCESS EXCLUSIVE, so EACH TABLE IS ITS OWN TRANSACTION with
-- lock_timeout 5s: a wait blocks one table's writers for at most 5 s, never the whole list behind one busy table. A
-- timeout fails the deploy (dt-deploy does not restart); the blocks before it stay committed, which is safe (a nullable
-- column nothing old reads) and a re-run completes the rest (IF NOT EXISTS). The ledger row is written only when the
-- whole file succeeds, so a re-run happens.
-- Window safety: migrations run while the old app is live. The old code names its columns on insert, so a new
-- nullable column does not touch its writes; the B75 exporter is by name and whole-row (P-5a), so archived JSON gains
-- the key with no exporter edit.
-- Outcome-neutral (KD-207): nothing in the SQE, RTB ranking or promotion, sizing, stops or exits reads either object.
--
-- NOT HERE: CARRIED_TABLES already carry writer_boot_id uuid NOT NULL (B-XSTOCK-BAR-AVAILABILITY) and are only checked;
-- BOOT_RECORD_TABLES carry the reference in their own boot_id (P-2). calibration_epoch_boundaries is written only by
-- migrations, so no process boot can name it.
-- Rollback: 2026-12-28-b-measurement-build-stamp-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;
SET LOCAL lock_timeout = '5s';
CREATE TABLE IF NOT EXISTS process_boots (
  boot_id            uuid        PRIMARY KEY,
  build_sha          text,
  pid                integer     NOT NULL,
  process_started_at timestamptz NOT NULL,
  kind               text        NOT NULL,
  dirty              boolean,
  recorded_at        timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT process_boots_build_sha_shape CHECK (build_sha IS NULL OR build_sha ~ '^[0-9a-f]{40}$'),
  CONSTRAINT process_boots_kind_shape CHECK (kind = 'server' OR kind ~ '^script:[a-z0-9][a-z0-9._-]*$'),
  CONSTRAINT process_boots_dirty_for_scripts CHECK ((kind = 'server') = (dirty IS NULL)),
  CONSTRAINT process_boots_pid_positive CHECK (pid > 0)
);
COMMENT ON TABLE process_boots IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284) P-5: one row per process boot (kind server) or script run (kind script:<name>). boot_id is minted by the process at start (server/core/process-identity.ts, server/core/script-identity.ts) and stamped on every record it writes as writer_boot_id. build_sha is the build define (server) or the checkout HEAD (script), NULL when the process carried none; dirty is set for scripts only. A record whose writer_boot_id has no row here was written by a process whose boot row did not land.';
COMMENT ON COLUMN process_boots.build_sha IS
  'The 40-character commit the process ran: the bundle''s build define for the server, git rev-parse HEAD at script start for a script. NULL when the process carried no valid identity; never a guessed value.';
COMMENT ON COLUMN process_boots.dirty IS
  'Scripts only: true when git status --porcelain was non-empty at script start, so build_sha does not name the code that ran. NULL for the server (its code is the bundle).';
COMMIT;

-- P-7: the reader's lookup. Three outcomes a study must keep apart, and the function keeps them apart:
--   (writer_boot(t.writer_boot_id)).boot_id IS NULL      -> no boot row: a NULL stamp, or a boot row that never landed
--   ... boot_id present, build_sha NULL                   -> the process ran with no build identity
--   ... boot_id present, build_sha set                    -> the build that wrote the record (check dirty for scripts)
BEGIN;
-- Schema-qualified so a reader role with a different search_path resolves the same table (Langston gate A minor (b)).
CREATE OR REPLACE FUNCTION public.writer_boot(p_boot_id uuid) RETURNS public.process_boots
  LANGUAGE sql STABLE PARALLEL SAFE
  AS $fn$ SELECT * FROM public.process_boots WHERE boot_id = p_boot_id $fn$;
COMMENT ON FUNCTION public.writer_boot(uuid) IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284) P-7: the process_boots row a record''s writer_boot_id names, e.g. (writer_boot(writer_boot_id)).build_sha. Test boot_id IS NULL for "no boot row", never build_sha: build_sha is also NULL for a boot that carried no build.';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE closed_trades ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN closed_trades.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE active_open_positions ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN active_open_positions.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE active_trade_logs ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN active_trade_logs.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE execution_attempt_audit ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN execution_attempt_audit.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE exit_decision_archive ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN exit_decision_archive.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE exit_strategy_alternates ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN exit_strategy_alternates.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE regime_factor_alternates ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN regime_factor_alternates.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE decision_quality_audit ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN decision_quality_audit.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE trade_excursion_record ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN trade_excursion_record.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE vts_open_trades ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN vts_open_trades.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE rtb_shadow_pairings ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN rtb_shadow_pairings.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE signal_eval_archive ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN signal_eval_archive.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE signal_eval_provenance ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN signal_eval_provenance.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE switch_on_shadow_evidence ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN switch_on_shadow_evidence.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE pair_scan_archive ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN pair_scan_archive.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE macro_feed_archive ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN macro_feed_archive.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE amr_decision_ledger ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN amr_decision_ledger.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE filter_diagnostics ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN filter_diagnostics.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_spot_ticker_snap ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN crypto_spot_ticker_snap.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_perp_ticker_snap ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN crypto_perp_ticker_snap.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_spot_ticker_snap ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN xstock_spot_ticker_snap.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_perp_ticker_snap ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN xstock_perp_ticker_snap.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_spot_ohlc_1m ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN crypto_spot_ohlc_1m.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE crypto_perp_ohlc_1m ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN crypto_perp_ohlc_1m.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_spot_ohlc_1m ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN xstock_spot_ohlc_1m.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE xstock_perp_ohlc_1m ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN xstock_perp_ohlc_1m.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE cost_environment_snapshots ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN cost_environment_snapshots.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

BEGIN;
SET LOCAL lock_timeout = '5s';
ALTER TABLE data_archive_exact_evidence ADD COLUMN IF NOT EXISTS writer_boot_id uuid;
COMMENT ON COLUMN data_archive_exact_evidence.writer_boot_id IS
  'B-MEASUREMENT-BUILD-STAMP (KD-284): the boot id of the process that wrote this row; join process_boots.boot_id for its build. Stated by every writer, no default. NULL on rows written before 2026-12-28''s release, or by a writer whose identity was missing (which raises an alert).';
COMMIT;

-- POST-CONDITIONS — every check RAISEs; a silent partial apply is impossible.
DO $$
DECLARE
  added_tables text[] := ARRAY[
    'closed_trades',
    'active_open_positions',
    'active_trade_logs',
    'execution_attempt_audit',
    'exit_decision_archive',
    'exit_strategy_alternates',
    'regime_factor_alternates',
    'decision_quality_audit',
    'trade_excursion_record',
    'vts_open_trades',
    'rtb_shadow_pairings',
    'signal_eval_archive',
    'signal_eval_provenance',
    'switch_on_shadow_evidence',
    'pair_scan_archive',
    'macro_feed_archive',
    'amr_decision_ledger',
    'filter_diagnostics',
    'crypto_spot_ticker_snap',
    'crypto_perp_ticker_snap',
    'xstock_spot_ticker_snap',
    'xstock_perp_ticker_snap',
    'crypto_spot_ohlc_1m',
    'crypto_perp_ohlc_1m',
    'xstock_spot_ohlc_1m',
    'xstock_perp_ohlc_1m',
    'cost_environment_snapshots',
    'data_archive_exact_evidence'
  ];
  carried_tables text[] := ARRAY[
    'xstock_bar_projection_flush_admission',
    'xstock_bar_projection_flush_completion',
    'xstock_bar_revision_event'
  ];
  t text;
  col record;
BEGIN
  FOREACH t IN ARRAY added_tables || carried_tables LOOP
    SELECT a.atttypid::regtype::text AS typ, a.attnotnull AS notnull, a.atthasdef AS hasdef
      INTO col
      FROM pg_attribute a
     WHERE a.attrelid = to_regclass('public.' || t) AND a.attname = 'writer_boot_id' AND NOT a.attisdropped;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: % has no writer_boot_id column', t;
    END IF;
    IF col.typ <> 'uuid' THEN
      RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: %.writer_boot_id is %, not uuid', t, col.typ;
    END IF;
    IF t = ANY (added_tables) AND (col.notnull OR col.hasdef) THEN
      RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: %.writer_boot_id must be nullable with no default (notnull=%, default=%)', t, col.notnull, col.hasdef;
    END IF;
  END LOOP;
  IF to_regclass('public.process_boots') IS NULL THEN
    RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: process_boots was not created';
  END IF;
  IF (SELECT count(*) FROM pg_constraint
       WHERE conrelid = 'public.process_boots'::regclass
         AND conname IN ('process_boots_pkey', 'process_boots_build_sha_shape', 'process_boots_kind_shape',
                         'process_boots_dirty_for_scripts', 'process_boots_pid_positive')) <> 5 THEN
    RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: process_boots is missing its key or a check';
  END IF;
  IF to_regprocedure('public.writer_boot(uuid)') IS NULL THEN
    RAISE EXCEPTION 'B-MEASUREMENT-BUILD-STAMP: the writer_boot(uuid) lookup (P-7) was not created';
  END IF;
END $$;
