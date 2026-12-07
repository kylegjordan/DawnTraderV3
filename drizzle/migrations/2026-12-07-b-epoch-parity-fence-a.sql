-- B-EPOCH-PARITY-FENCE (row 99, #900/#901/#910) Step 3, deploy A: the epoch stamp columns, the boundary ledger and its back-fill.
-- Scope:     Claude Comms and Packages/Scope Files/B_EPOCH_PARITY_FENCE_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_EPOCH_PARITY_FENCE_PRE_AUDIT.md (§A6, §A7, §A9; P6.1-P6.4, P7.1-P7.4, P9.1)
--
-- WHAT, five changes:
--   1. closed_trades, active_open_positions and vts_open_trades gain calibration_epoch INTEGER NOT NULL DEFAULT 0 (P6.1,
--      P6.2). 0 means UNSTAMPED (P6.3): every row written before this deploy, and any row the old code writes in the
--      window between this migration and the restart. The DEFAULT exists only for that window; file B (a later
--      deploy) drops it, after which a writer that omits the stamp is refused by the database. A NOT NULL column with
--      a constant default is a catalogue change in Postgres 11+, not a table rewrite.
--   2. vts_open_trades gains calibration_source TEXT NOT NULL DEFAULT 'vts' with a CHECK on the three learning sources
--      (P6.4, Langston Step-2 shadow ruling (a)). A shadow row is a paper_sim or live observation that the VTS runner
--      carries; its epoch is resolved against THAT source, and the source is stored so a restart carries both
--      (P6.5). The DEFAULT 'vts' is right for every non-shadow row and WRONG for the 251,107 shadow rows measured on
--      staging 2026-12-07 (all context.mode 'paper'): the next file, 2026-12-07-b-epoch-parity-fence-a2-shadow-source.sql,
--      relabels them from context.mode, outside this file's table locks. File B keeps the CHECK, drops the default,
--      relabels any shadow row the old code wrote between A2 and the restart, and asserts no shadow row carries 'vts'.
--   3. calibration_epoch_boundaries (P7.1): one row per epoch value per cell (source, asset_class), recording where
--      that value came from and when it took effect. The name calibration_ledger is taken (2026-09-11 :69).
--      Column rules stated in the pre-audit: unique (source, asset_class, to_epoch); kind 'creation' <=> from_epoch
--      IS NULL; kind 'bump' => to_epoch = from_epoch + 1; source in the three learning sources.
--      ⚠ INFERRED BY THE IMPLEMENTER, NOT STATED IN THE PRE-AUDIT (labelled for Step 4):
--        - kd207_verdict tokens: 'class-local' (a class row), 'all-cell' (a wildcard row), 'strategy-local' reserved.
--        - deployed_at is NULL exactly when the basis is 'provenance-unknown-pre-ledger'.
--        - deploy_sha is NOT NULL exactly when the basis is 'runner'.
--        - migration_file is NOT NULL unless the basis is 'provenance-unknown-pre-ledger'.
--        - parent_epoch is NULL unless kind = 'creation'.
--        - asset_class '*' rows carry kd207_verdict 'all-cell', and class rows never do.
--      module_constants.updated_at is NEVER a basis (A7.2: the three wildcard rows carry 2026-06-09 22:30:02.969554Z, a
--      database-clock stamp from hand writes 22 h before the seed applied; the seed's ON CONFLICT DO NOTHING changed
--      nothing on staging).
--   4. The back-fill (P7.3): 28 rows on staging, derived here and checked against the live module_constants values
--      rather than typed in. Event list in MANIFEST order (NOT applied_at order: a fresh database applies every file
--      in one run):
--        - 3 wildcard creations at 1, and the B-4.5 / B-4.7 hand bumps (live, paper_sim, vts 1->2; vts 2->3), each
--          applied only while it does not pass the live wildcard value (a fresh database has none of them).
--          BASIS provenance-unknown-pre-ledger: deployed_at NULL, window unbounded below and closed at the first
--          migration that READ the cell (vts: 06-11c; paper_sim: 09-03; live: 09-11), A7.2-A7.3.
--        - 5 class creations. Four are derived from the wildcard (to = parent + 1, parent_epoch recorded); 09-03 is a
--          literal 3 with no parent.
--        - the class bumps, prior + 1 per cell, in MANIFEST order.
--        - the three 09-11 rows (vts/xstock and paper_sim/xstock bumps, live/xstock creation) are included only when
--          the live/xstock_spot cell exists: that row is the presence evidence that the fee-change branch fired.
--          Migration rows: BASIS _migrations.applied_at, deployed_at and window = that instant, deploy_sha NULL (A7.5:
--          no migration ever recorded one).
--   5. Drops calibration_state from closed_trades and active_open_positions (P9.1, A9). Live: NOT NULL DEFAULT
--      'pre_calibration_xstock_2026_05', declared in neither table's shared/schema.ts entry and written by no writer;
--      the one reader (scripts/codex-export/export-data.sql:28) is updated in the same commit. The running code never
--      names the column, so the drop is safe in the window before the restart. vts_open_trades.calibration_state
--      STAYS (P10: exit-strategy-replay-service.ts reads it).
--   Then the linkage check (P7.4): per cell, the first row is a creation, each from_epoch equals the prior to_epoch,
--   and the last to_epoch equals the live module_constants value; every calibration_epoch row is scoped
--   exchange/strategy/regime '*'; the ledger's cells and module_constants' cells match one to one. Any mismatch
--   RAISEs and the whole file rolls back, rather than recording a guessed history.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-07-b-epoch-parity-fence-a-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
DECLARE
  missing text;
BEGIN
  IF to_regclass('public.calibration_epoch_boundaries') IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE refused: calibration_epoch_boundaries already exists';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE refused: module_constants does not exist';
  END IF;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public'
       AND table_name IN ('closed_trades', 'active_open_positions', 'vts_open_trades')
       AND column_name IN ('calibration_epoch', 'calibration_source')
  ) THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE refused: a calibration_epoch or calibration_source trade column already exists';
  END IF;
  IF (SELECT count(*) FROM information_schema.columns
       WHERE table_schema = 'public'
         AND table_name IN ('closed_trades', 'active_open_positions')
         AND column_name = 'calibration_state') <> 2 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE refused: calibration_state is not present on both closed_trades and active_open_positions';
  END IF;
  SELECT string_agg(f, ', ') INTO missing
    FROM unnest(ARRAY[
      '2026-06-10-item4-step2-calibration-epoch.sql',
      '2026-06-11c-b5-amr-body.sql',
      '2026-06-12a-b5-evgap-units-epoch.sql',
      '2026-09-02-fg2-obj5c-vts-epoch-bump.sql',
      '2026-09-03-b-xstock-feed-sanity.sql',
      '2026-09-11-b-xstock-fee-contract.sql',
      '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql',
      '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql',
      '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql',
      '2026-09-30-b-price-side-8a-p4c-inc3.sql',
      '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql',
      '2026-11-07-b-price-side-kd19-vts-epoch.sql',
      '2026-11-08-b-price-side-1250-xstock-epoch.sql'
    ]) AS f
   WHERE NOT EXISTS (SELECT 1 FROM _migrations m WHERE m.name = f);
  IF missing IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE refused: epoch migrations not applied: %', missing;
  END IF;
END
$guard$;

-- 1. The stamp columns (DEFAULT 0 for the deploy window only; file B drops it).
ALTER TABLE closed_trades         ADD COLUMN calibration_epoch integer NOT NULL DEFAULT 0;
ALTER TABLE active_open_positions ADD COLUMN calibration_epoch integer NOT NULL DEFAULT 0;
ALTER TABLE vts_open_trades       ADD COLUMN calibration_epoch integer NOT NULL DEFAULT 0;

COMMENT ON COLUMN closed_trades.calibration_epoch IS
  'B-EPOCH-PARITY-FENCE: the calibration epoch (module_constants calibration_epoch, resolved for the trade''s mode and '
  'asset class) at the moment the record was created. Written once by createClosedTrade; never updated. 0 = unstamped '
  '(written before 2026-12-07 deploy A).';
COMMENT ON COLUMN active_open_positions.calibration_epoch IS
  'B-EPOCH-PARITY-FENCE: copied from the position''s closed_trades record at open, or carried on restore. Never '
  'updated. 0 = unstamped.';
COMMENT ON COLUMN vts_open_trades.calibration_epoch IS
  'B-EPOCH-PARITY-FENCE: the epoch of calibration_source for the trade''s asset class at open; carried on restart. '
  'Never updated. 0 = unstamped.';

-- 2. The source the VTS row's epoch was resolved against.
-- The column is added bare and its CHECK NOT VALID (Langston Step-4 R-4): a CHECK added in the same ALTER would verify
-- every existing row with a scan of vts_open_trades (291,338 rows, 336 MB measured 2026-12-07) while this transaction
-- holds ACCESS EXCLUSIVE on the three trade tables. NOT VALID skips that scan but is enforced on every insert and
-- update from this COMMIT on; the existing rows all hold the DEFAULT 'vts'. File A2 runs VALIDATE CONSTRAINT in its own
-- transaction, where it takes SHARE UPDATE EXCLUSIVE, which does not block readers or writers.
ALTER TABLE vts_open_trades
  ADD COLUMN calibration_source text NOT NULL DEFAULT 'vts';
ALTER TABLE vts_open_trades
  ADD CONSTRAINT vts_open_trades_calibration_source_check CHECK (calibration_source IN ('vts', 'paper_sim', 'live')) NOT VALID;

COMMENT ON COLUMN vts_open_trades.calibration_source IS
  'B-EPOCH-PARITY-FENCE: the learning source calibration_epoch was resolved against: vts for a VTS trade, paper_sim or '
  'live for a shadow row the VTS runner carries. Written once at open; carried on restart.';

-- 3. The boundary ledger.
CREATE TABLE calibration_epoch_boundaries (
  id                bigserial PRIMARY KEY,
  source            text        NOT NULL,
  asset_class       text        NOT NULL,
  from_epoch        integer,
  to_epoch          integer     NOT NULL,
  parent_epoch      integer,
  kind              text        NOT NULL,
  kd207_verdict     text        NOT NULL,
  migration_file    text,
  batch_id          text        NOT NULL,
  deploy_sha        text,
  deployed_at       timestamptz,
  deployed_window   tstzrange   NOT NULL,
  deployed_at_basis text        NOT NULL,
  citation          text        NOT NULL,
  recorded_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT calibration_epoch_boundaries_cell_epoch_key UNIQUE (source, asset_class, to_epoch),
  CONSTRAINT calibration_epoch_boundaries_source_check CHECK (source IN ('vts', 'paper_sim', 'live')),
  CONSTRAINT calibration_epoch_boundaries_kind_check CHECK (kind IN ('creation', 'bump', 'writer-unrecovered')),
  CONSTRAINT calibration_epoch_boundaries_creation_check CHECK ((kind = 'creation') = (from_epoch IS NULL)),
  CONSTRAINT calibration_epoch_boundaries_bump_check CHECK (kind <> 'bump' OR to_epoch = from_epoch + 1),
  CONSTRAINT calibration_epoch_boundaries_to_check CHECK (to_epoch >= 1),
  CONSTRAINT calibration_epoch_boundaries_basis_check CHECK (deployed_at_basis IN
    ('runner', 'runner-unstamped', '_migrations.applied_at', 'provenance-unknown-pre-ledger')),
  -- ⚠ The checks below are the implementer's inferences (see header item 3), labelled for Step 4.
  CONSTRAINT calibration_epoch_boundaries_verdict_check CHECK (kd207_verdict IN ('class-local', 'all-cell', 'strategy-local')),
  CONSTRAINT calibration_epoch_boundaries_wildcard_verdict_check CHECK ((asset_class = '*') = (kd207_verdict = 'all-cell')),
  CONSTRAINT calibration_epoch_boundaries_deployed_at_check CHECK
    ((deployed_at IS NULL) = (deployed_at_basis = 'provenance-unknown-pre-ledger')),
  CONSTRAINT calibration_epoch_boundaries_sha_check CHECK ((deploy_sha IS NOT NULL) = (deployed_at_basis = 'runner')),
  CONSTRAINT calibration_epoch_boundaries_sha_shape_check CHECK (deploy_sha IS NULL OR deploy_sha ~ '^[0-9a-f]{40}$'),
  CONSTRAINT calibration_epoch_boundaries_file_check CHECK
    (migration_file IS NOT NULL OR deployed_at_basis = 'provenance-unknown-pre-ledger'),
  CONSTRAINT calibration_epoch_boundaries_parent_check CHECK (parent_epoch IS NULL OR kind = 'creation')
);

COMMENT ON TABLE calibration_epoch_boundaries IS
  'B-EPOCH-PARITY-FENCE (P7): one row per calibration_epoch value per (source, asset_class) cell — where it came from '
  'and when it took effect. Every migration that moves an epoch inserts its row here in the same transaction '
  '(deploy_sha from the runner''s dawntrader.deploy_sha session setting). A boot check RAISEs an alert when this '
  'chain and module_constants disagree. deployed_window, never module_constants.updated_at, dates a cell.';

-- 4. The back-fill.
CREATE TEMP TABLE _bepf_events (
  ord            int PRIMARY KEY,
  source         text NOT NULL,
  asset_class    text NOT NULL,
  op             text NOT NULL,          -- 'create-literal' | 'create-derived' | 'bump' | 'hand-bump'
  literal_to     int,
  migration_file text,
  batch_id       text NOT NULL,
  citation       text NOT NULL,
  fee_branch     boolean NOT NULL DEFAULT false
) ON COMMIT DROP;

INSERT INTO _bepf_events (ord, source, asset_class, op, literal_to, migration_file, batch_id, citation, fee_branch) VALUES
  -- Wildcard cells: provenance unknown (A7.2). Rows predate the seed on staging; the seed creates them on a fresh database.
  ( 1, 'vts',       '*', 'create-literal', 1, NULL, 'ITEM-4',
       'seed 2026-06-10-item4-step2-calibration-epoch.sql:17; staging row hand-written before the seed (pre-audit A7.2)', false),
  ( 2, 'paper_sim', '*', 'create-literal', 1, NULL, 'ITEM-4',
       'seed 2026-06-10-item4-step2-calibration-epoch.sql:18; staging row hand-written before the seed (pre-audit A7.2)', false),
  ( 3, 'live',      '*', 'create-literal', 1, NULL, 'ITEM-4',
       'seed 2026-06-10-item4-step2-calibration-epoch.sql:19; staging row hand-written before the seed (pre-audit A7.2)', false),
  ( 4, 'live',      '*', 'hand-bump', NULL, NULL, 'B-4.5',
       'B_4_5_COMPLETION_REPORT.md:11,:13,:19 (live 1->2, hand write)', false),
  ( 5, 'paper_sim', '*', 'hand-bump', NULL, NULL, 'B-4.5',
       'B_4_5_COMPLETION_REPORT.md:11,:13,:19 (paper_sim 1->2, hand write)', false),
  ( 6, 'vts',       '*', 'hand-bump', NULL, NULL, 'B-4.5',
       'B_4_5_COMPLETION_REPORT.md:11,:13,:19 (vts 1->2, hand write)', false),
  ( 7, 'vts',       '*', 'hand-bump', NULL, NULL, 'B-4.7',
       'B_4_7_COMPLETION_REPORT.md:4,:39 (vts 2->3, hand write)', false),
  -- Class cells, MANIFEST order.
  ( 8, 'vts',       'xstock_spot', 'create-derived', NULL, '2026-06-11c-b5-amr-body.sql', 'B-5 AMR',
       '2026-06-11c-b5-amr-body.sql:246-250 (INSERT wildcard vts + 1)', false),
  ( 9, 'vts',       'xstock_spot', 'bump', NULL, '2026-06-12a-b5-evgap-units-epoch.sql', 'B-5 Obj-15a',
       '2026-06-12a-b5-evgap-units-epoch.sql:27-30 (UPDATE vts/xstock_spot + 1)', false),
  (10, 'vts',       'crypto_spot', 'create-derived', NULL, '2026-06-12a-b5-evgap-units-epoch.sql', 'B-5 Obj-15a',
       '2026-06-12a-b5-evgap-units-epoch.sql:32-36 (INSERT wildcard vts + 1)', false),
  (11, 'vts',       'crypto_spot', 'bump', NULL, '2026-09-02-fg2-obj5c-vts-epoch-bump.sql', 'F-G-2 OBJ-5c',
       '2026-09-02-fg2-obj5c-vts-epoch-bump.sql:23-29 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (12, 'vts',       'xstock_spot', 'bump', NULL, '2026-09-02-fg2-obj5c-vts-epoch-bump.sql', 'F-G-2 OBJ-5c',
       '2026-09-02-fg2-obj5c-vts-epoch-bump.sql:23-29 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (13, 'paper_sim', 'xstock_spot', 'create-literal', 3, '2026-09-03-b-xstock-feed-sanity.sql', 'B-XSTOCK-FEED-SANITY',
       '2026-09-03-b-xstock-feed-sanity.sql:57-58 (INSERT paper_sim/xstock_spot literal 3)', false),
  (14, 'vts',       'xstock_spot', 'bump', NULL, '2026-09-11-b-xstock-fee-contract.sql', 'B-XSTOCK-FEE-CONTRACT',
       '2026-09-11-b-xstock-fee-contract.sql:83-87 (UPDATE xstock_spot + 1 when the fee changed)', true),
  (15, 'paper_sim', 'xstock_spot', 'bump', NULL, '2026-09-11-b-xstock-fee-contract.sql', 'B-XSTOCK-FEE-CONTRACT',
       '2026-09-11-b-xstock-fee-contract.sql:83-87 (UPDATE xstock_spot + 1 when the fee changed)', true),
  (16, 'live',      'xstock_spot', 'create-derived', NULL, '2026-09-11-b-xstock-fee-contract.sql', 'B-XSTOCK-FEE-CONTRACT',
       '2026-09-11-b-xstock-fee-contract.sql:91-97 (INSERT wildcard live + 1 when the fee changed)', true),
  (17, 'vts',       'crypto_spot', 'bump', NULL, '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql', '8a-P3',
       '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql:30-33 (UPDATE crypto_spot vts + paper_sim; paper_sim cell absent then)', false),
  (18, 'paper_sim', 'crypto_spot', 'create-derived', NULL, '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql', '8a-P3',
       '2026-09-15-b-price-side-8a-p3-vts-crypto-epoch.sql:37-43 (INSERT wildcard paper_sim + 1)', false),
  (19, 'paper_sim', 'xstock_spot', 'bump', NULL, '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql', '8a-P4b',
       '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql:31-34 (UPDATE xstock_spot paper_sim + vts + 1)', false),
  (20, 'vts',       'xstock_spot', 'bump', NULL, '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql', '8a-P4b',
       '2026-09-18-b-price-side-8a-p4b-paper-xstock-epoch.sql:31-34 (UPDATE xstock_spot paper_sim + vts + 1)', false),
  (21, 'paper_sim', 'xstock_spot', 'bump', NULL, '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql', '8a-P4b C1',
       '2026-09-19-b-price-side-8a-p4b-c1-paper-xstock-epoch.sql:28-31 (UPDATE xstock_spot paper_sim + 1)', false),
  (22, 'vts',       'crypto_spot', 'bump', NULL, '2026-09-30-b-price-side-8a-p4c-inc3.sql', '8a-P4c inc3',
       '2026-09-30-b-price-side-8a-p4c-inc3.sql:24-30 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (23, 'vts',       'xstock_spot', 'bump', NULL, '2026-09-30-b-price-side-8a-p4c-inc3.sql', '8a-P4c inc3',
       '2026-09-30-b-price-side-8a-p4c-inc3.sql:24-30 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (24, 'paper_sim', 'xstock_spot', 'bump', NULL, '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql', 'RELAND inc B',
       '2026-10-17-b-xstock-bid-trigger-reland-incb-epoch.sql:29-32 (UPDATE xstock_spot paper_sim + 1)', false),
  (25, 'vts',       'crypto_spot', 'bump', NULL, '2026-11-07-b-price-side-kd19-vts-epoch.sql', 'KD-19',
       '2026-11-07-b-price-side-kd19-vts-epoch.sql:25-28 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (26, 'vts',       'xstock_spot', 'bump', NULL, '2026-11-07-b-price-side-kd19-vts-epoch.sql', 'KD-19',
       '2026-11-07-b-price-side-kd19-vts-epoch.sql:25-28 (UPDATE vts crypto_spot + xstock_spot + 1)', false),
  (27, 'paper_sim', 'xstock_spot', 'bump', NULL, '2026-11-08-b-price-side-1250-xstock-epoch.sql', '#1250',
       '2026-11-08-b-price-side-1250-xstock-epoch.sql:24-27 (UPDATE xstock_spot paper_sim + vts + 1)', false),
  (28, 'vts',       'xstock_spot', 'bump', NULL, '2026-11-08-b-price-side-1250-xstock-epoch.sql', '#1250',
       '2026-11-08-b-price-side-1250-xstock-epoch.sql:24-27 (UPDATE xstock_spot paper_sim + vts + 1)', false);

DO $backfill$
DECLARE
  e            record;
  cur          jsonb := '{}'::jsonb;   -- cell key 'source|asset_class' -> current epoch while replaying
  cell         text;
  prev_e        int;
  parent       int;
  to_e         int;
  live_w       int;
  fee_fired    boolean;
  ev_at           timestamptz;
  reader_at    timestamptz;
BEGIN
  fee_fired := EXISTS (
    SELECT 1 FROM module_constants
     WHERE module_name = 'calibration_epoch' AND asset_class = 'xstock_spot' AND constant_name = 'live'
  );

  FOR e IN SELECT * FROM _bepf_events ORDER BY ord LOOP
    CONTINUE WHEN e.fee_branch AND NOT fee_fired;
    cell  := e.source || '|' || e.asset_class;
    prev_e := (cur ->> cell)::int;
    parent := NULL;

    IF e.op = 'hand-bump' THEN
      -- Applied only while it does not pass the live wildcard value (a fresh database has none).
      SELECT (value)::text::numeric::int INTO live_w FROM module_constants
       WHERE module_name = 'calibration_epoch' AND exchange = '*' AND asset_class = '*'
         AND strategy = '*' AND regime = '*' AND constant_name = e.source;
      CONTINUE WHEN live_w IS NULL OR prev_e IS NULL OR prev_e + 1 > live_w;
      to_e := prev_e + 1;
    ELSIF e.op = 'bump' THEN
      IF prev_e IS NULL THEN
        RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: event % bumps cell % before it was created', e.ord, cell;
      END IF;
      to_e := prev_e + 1;
    ELSIF e.op = 'create-derived' THEN
      parent := (cur ->> (e.source || '|*'))::int;
      IF parent IS NULL THEN
        RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: event % derives from wildcard % before it exists', e.ord, e.source;
      END IF;
      to_e := parent + 1;
    ELSE
      to_e := e.literal_to;
    END IF;

    IF e.op LIKE 'create%' AND prev_e IS NOT NULL THEN
      RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: event % creates cell % twice', e.ord, cell;
    END IF;

    IF e.migration_file IS NULL THEN
      -- Pre-ledger: unbounded below, closed at the first migration that read the cell.
      SELECT m.applied_at INTO reader_at FROM _migrations m
       WHERE m.name = CASE e.source
                        WHEN 'vts'       THEN '2026-06-11c-b5-amr-body.sql'
                        WHEN 'paper_sim' THEN '2026-09-03-b-xstock-feed-sanity.sql'
                        WHEN 'live'      THEN '2026-09-11-b-xstock-fee-contract.sql'
                      END;
      IF reader_at IS NULL THEN
        RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: no first-reader applied_at for wildcard %', e.source;
      END IF;
      INSERT INTO calibration_epoch_boundaries
        (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
         deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
      VALUES
        (e.source, e.asset_class, prev_e, to_e, NULL,
         CASE WHEN e.op LIKE 'create%' THEN 'creation' ELSE 'bump' END,
         'all-cell', NULL, e.batch_id, NULL, NULL, tstzrange(NULL, reader_at, '(]'),
         'provenance-unknown-pre-ledger', e.citation);
    ELSE
      SELECT m.applied_at INTO ev_at FROM _migrations m WHERE m.name = e.migration_file;
      IF ev_at IS NULL THEN
        RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: % has no _migrations.applied_at', e.migration_file;
      END IF;
      INSERT INTO calibration_epoch_boundaries
        (source, asset_class, from_epoch, to_epoch, parent_epoch, kind, kd207_verdict, migration_file, batch_id,
         deploy_sha, deployed_at, deployed_window, deployed_at_basis, citation)
      VALUES
        (e.source, e.asset_class, prev_e, to_e, parent,
         CASE WHEN e.op LIKE 'create%' THEN 'creation' ELSE 'bump' END,
         'class-local', e.migration_file, e.batch_id, NULL, ev_at, tstzrange(ev_at, ev_at, '[]'),
         '_migrations.applied_at', e.citation);
    END IF;

    cur := jsonb_set(cur, ARRAY[cell], to_jsonb(to_e));
  END LOOP;
END
$backfill$;

-- 5. calibration_state off the two paper tables (vts_open_trades keeps it, P10).
ALTER TABLE closed_trades         DROP COLUMN calibration_state;
ALTER TABLE active_open_positions DROP COLUMN calibration_state;

DO $check$
DECLARE
  n       int;
  bad     text;
BEGIN
  -- Columns landed as declared.
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name IN ('closed_trades', 'active_open_positions', 'vts_open_trades')
     AND column_name = 'calibration_epoch' AND is_nullable = 'NO' AND data_type = 'integer';
  IF n <> 3 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: expected 3 NOT NULL integer calibration_epoch columns, found %', n;
  END IF;
  SELECT count(*) INTO n FROM information_schema.columns
   WHERE table_schema = 'public' AND column_name = 'calibration_state'
     AND table_name IN ('closed_trades', 'active_open_positions', 'vts_open_trades');
  IF n <> 1 THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: expected calibration_state on vts_open_trades only, found % columns', n;
  END IF;

  -- P7.4 (1): every calibration_epoch row is scoped exchange/strategy/regime '*' and holds a whole number >= 1.
  SELECT string_agg(asset_class || '/' || constant_name, ', ') INTO bad FROM module_constants
   WHERE module_name = 'calibration_epoch'
     AND (exchange <> '*' OR strategy <> '*' OR regime <> '*'
          -- CASE, not OR: SQL does not promise left-to-right evaluation, so the numeric cast must sit behind the type
          -- test or a non-number value could raise a cast error in place of this exception.
          OR CASE WHEN jsonb_typeof(value) = 'number'
                  THEN (value)::text::numeric <> trunc((value)::text::numeric) OR (value)::text::numeric < 1
                  ELSE true END);
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: calibration_epoch rows off the (*,*,*) scope or not a whole number >= 1: %', bad;
  END IF;

  -- P7.4 (2): the ledger's cells and module_constants' cells match one to one.
  SELECT string_agg(k, ', ') INTO bad FROM (
    (SELECT DISTINCT source || '|' || asset_class AS k FROM calibration_epoch_boundaries
     EXCEPT SELECT constant_name || '|' || asset_class FROM module_constants WHERE module_name = 'calibration_epoch')
    UNION ALL
    (SELECT constant_name || '|' || asset_class FROM module_constants WHERE module_name = 'calibration_epoch'
     EXCEPT SELECT DISTINCT source || '|' || asset_class FROM calibration_epoch_boundaries)
  ) d;
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: ledger cells and module_constants cells differ: %', bad;
  END IF;

  -- P7.4 (3): per cell, first row a creation, each from = prior to, last to = the live value.
  SELECT string_agg(source || '|' || asset_class || ' at ' || to_epoch, ', ') INTO bad FROM (
    SELECT b.*, lag(b.to_epoch) OVER w AS prev_to, row_number() OVER w AS rn
      FROM calibration_epoch_boundaries b
    WINDOW w AS (PARTITION BY b.source, b.asset_class ORDER BY b.to_epoch)
  ) x
   WHERE (rn = 1 AND kind <> 'creation') OR (rn > 1 AND from_epoch IS DISTINCT FROM prev_to);
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: ledger chain broken at %', bad;
  END IF;
  SELECT string_agg(mc.constant_name || '|' || mc.asset_class || ' live ' || (mc.value)::text || ' ledger ' ||
                    coalesce(l.last_to::text, 'none'), ', ') INTO bad
    FROM module_constants mc
    LEFT JOIN (SELECT source, asset_class, max(to_epoch) AS last_to FROM calibration_epoch_boundaries
                GROUP BY source, asset_class) l
      ON l.source = mc.constant_name AND l.asset_class = mc.asset_class
   WHERE mc.module_name = 'calibration_epoch'
     AND l.last_to IS DISTINCT FROM (mc.value)::text::numeric::int;
  IF bad IS NOT NULL THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: ledger end differs from the live epoch: %', bad;
  END IF;

  -- Count: one creation row per live cell.
  SELECT count(*) INTO n FROM calibration_epoch_boundaries WHERE kind = 'creation';
  IF n <> (SELECT count(*) FROM module_constants WHERE module_name = 'calibration_epoch') THEN
    RAISE EXCEPTION 'B-EPOCH-PARITY-FENCE: expected one creation per cell, found %', n;
  END IF;
  RAISE NOTICE 'B-EPOCH-PARITY-FENCE: calibration_epoch_boundaries back-filled with % rows',
    (SELECT count(*) FROM calibration_epoch_boundaries);
END
$check$;

COMMIT;
