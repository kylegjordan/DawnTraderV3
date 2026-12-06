-- B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3, commit 1: P-2 (schema half), P-5, the R-4 index.
-- Scope:     Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md (§7 P-2, P-5; §11 R-4, C-6)
--
-- WHAT, three changes:
--   1. switch_on_shadow_evidence gains signal_id TEXT and calibration_epoch INTEGER. Site C1 (the paper SHADOW
--      ev_reject) writes its refusal here, and these are the join key to the signal's outcome and the calibration
--      epoch it was judged under. Both NULLABLE: the sqe_shadow and maker_taker rows, and every row written before
--      this deploy, have neither. Adding a nullable column with no default is a catalogue change only (no rewrite).
--   2. A partial expression index on signal_eval_archive, keyed on gate_decision->>'signalId' and limited to rows
--      that carry the key (ruling R-4: no new column). Sites A0, A1 and B1 put the signalId at the top level of
--      gate_decision. A reader must repeat the predicate (AND gate_decision ? 'signalId') for the planner to use it.
--      ⚠ It is created ON ONLY the partitioned parent, which is instant and leaves the parent index INVALID while
--      any existing partition lacks its own. A partition created from now on (b74/b70 and the passive-archive
--      bootstrap all use CREATE TABLE ... PARTITION OF) gets its index automatically. The EXISTING partitions are
--      indexed by `npm run netev:refusal-index-attach` AFTER the deploy: CREATE INDEX CONCURRENTLY per partition,
--      then ALTER INDEX ... ATTACH PARTITION, so archive inserts are never blocked. A plain CREATE INDEX on the
--      parent here would hold a SHARE lock on every partition for the whole build, block the archive writer, and
--      overflow its queue into dropped rows. CONCURRENTLY cannot run inside this file (db-migrate sends it whole).
--   3. refusal_capture_ledger: one row per site per closed minute (ruling C-6), counting what each refusal site
--      attempted, queued, wrote and lost, so a missing or partial minute is visible instead of reading as "no
--      refusals". Written insert-once (ON CONFLICT (minute_start, site) DO NOTHING). The id column exists for the
--      B75 plain retention lane, which deletes by id in timestamp order.
--
-- Seeds data_lifecycle 'refusal_capture_ledger.hot_retention_days' = 30 (a jsonb NUMBER, scope '*'), which the B75
-- retention sweep reads for the plain-lane registration this batch adds (archive: true — export to warm, then delete).
-- A missing constant aborts the WHOLE night's sweep, so this seed must land before the registration code
-- (dt-deploy runs db:migrate before the restart). ON CONFLICT DO NOTHING keeps a hand-set value; the check below
-- then refuses unless what is stored is a positive jsonb number.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-06-b-netev-refusal-instrument-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.refusal_capture_ledger') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: refusal_capture_ledger already exists';
  END IF;
  IF to_regclass('public.switch_on_shadow_evidence') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: switch_on_shadow_evidence does not exist';
  END IF;
  IF to_regclass('public.signal_eval_archive') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: signal_eval_archive does not exist';
  END IF;
  IF to_regclass('public.signal_eval_archive_signal_id') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: index signal_eval_archive_signal_id already exists';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: module_constants does not exist';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute
              WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
                AND attname IN ('signal_id', 'calibration_epoch') AND NOT attisdropped) THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: switch_on_shadow_evidence already has signal_id or calibration_epoch';
  END IF;
END $guard$;

-- 1. C1's join key and epoch.
ALTER TABLE switch_on_shadow_evidence
  ADD COLUMN signal_id         TEXT,
  ADD COLUMN calibration_epoch INTEGER;

-- 2. The R-4 lookup index, parent only (see header).
CREATE INDEX signal_eval_archive_signal_id
  ON ONLY signal_eval_archive ((gate_decision ->> 'signalId'))
  WHERE gate_decision ? 'signalId';

-- 3. The capture ledger.
CREATE TABLE refusal_capture_ledger (
  id                    bigserial   PRIMARY KEY,
  minute_start          timestamptz NOT NULL,
  site                  text        NOT NULL,
  attempted             integer     NOT NULL,
  enqueued              integer     NOT NULL,
  written               integer     NOT NULL,
  lost_overflow         integer     NOT NULL,
  lost_flush            integer     NOT NULL,
  pending_at_close      integer     NOT NULL,
  refused_no_signal_id  integer     NOT NULL,
  evaluation_id_null    integer     NOT NULL,
  kill_switch_off       integer     NOT NULL,
  kill_switch_seen_off  boolean     NOT NULL,
  stamp_missing         integer     NOT NULL,
  epoch_unavailable     integer     NOT NULL,
  partial_minute        boolean     NOT NULL,
  complete              boolean     NOT NULL,
  closed_at             timestamptz NOT NULL,
  CONSTRAINT refusal_ledger_site_chk     CHECK (site IN ('A0', 'A1', 'B1', 'C1')),
  CONSTRAINT refusal_ledger_counts_chk   CHECK (attempted >= 0 AND enqueued >= 0 AND written >= 0 AND lost_overflow >= 0
                                                AND lost_flush >= 0 AND pending_at_close >= 0
                                                AND refused_no_signal_id >= 0 AND evaluation_id_null >= 0
                                                AND kill_switch_off >= 0 AND stamp_missing >= 0
                                                AND epoch_unavailable >= 0),
  -- complete is the writer's verdict; the table refuses a row that calls itself complete while showing a loss.
  CONSTRAINT refusal_ledger_complete_chk CHECK (NOT complete OR (written = attempted AND lost_overflow = 0
                                                AND lost_flush = 0 AND pending_at_close = 0
                                                AND refused_no_signal_id = 0 AND stamp_missing = 0
                                                AND kill_switch_off = 0 AND NOT kill_switch_seen_off
                                                AND NOT partial_minute)),
  CONSTRAINT refusal_ledger_minute_site_uniq UNIQUE (minute_start, site)
);

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'refusal_capture_ledger.hot_retention_days', '30'::jsonb,
        'b-netev-refusal-instrument')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cons int;
  n_cols int;
  v      jsonb;
  n_seed int;
BEGIN
  SELECT count(*) INTO n_cols
    FROM pg_attribute
   WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
     AND attname IN ('signal_id', 'calibration_epoch') AND NOT attisdropped;
  IF n_cols <> 2 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected 2 new columns on switch_on_shadow_evidence, found %', n_cols;
  END IF;
  IF to_regclass('public.signal_eval_archive_signal_id') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: index signal_eval_archive_signal_id was not created';
  END IF;
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.refusal_capture_ledger'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 4 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected 4 check/unique constraints on refusal_capture_ledger, found %', n_cons;
  END IF;
  SELECT count(*) INTO n_seed
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND constant_name = 'refusal_capture_ledger.hot_retention_days';
  IF n_seed <> 1 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected exactly one data_lifecycle row for refusal_capture_ledger.hot_retention_days, found % (a narrow-scope row would mint the sweep''s narrow-scope alert)', n_seed;
  END IF;
  SELECT value INTO v
    FROM module_constants
   WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
     AND constant_name = 'refusal_capture_ledger.hot_retention_days';
  IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: refusal_capture_ledger.hot_retention_days at scope * must be a positive jsonb number, found %', v;
  END IF;
END $check$;

COMMIT;
