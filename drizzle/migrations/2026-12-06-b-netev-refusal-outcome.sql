-- B-NETEV-REFUSAL-INSTRUMENT (row 152, roadmap 25-15, #205) Step 3, commit 2: P-6, the outcome table.
-- Scope:     Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_SCOPE.md
-- Pre-audit: Claude Comms and Packages/Scope Files/B_NETEV_REFUSAL_INSTRUMENT_PRE_AUDIT.md (§4, §5 P-6; §11 R-1, C-5, C-8, C-9)
--
-- WHAT, three changes:
--   1. switch_on_shadow_evidence gains entry_price, stop_price and target_price (NUMERIC, nullable). Site C1 (the
--      paper SHADOW ev_reject) now records the refused signal's own levels, which the outcome resolver walks. Sites
--      A0, A1 and B1 already carry them in signal_eval_archive.gate_decision. NULLABLE: the sqe_shadow and
--      maker_taker rows, and every C1 row written before this deploy, have none (the resolver grades such a C1 row
--      Data-blocked rather than inventing levels). A nullable column with no default is a catalogue change only.
--   2. refusal_outcome: ONE row per refusal, written ONCE by the resolver when the outcome is final:
--        - the stop or the target was crossed (grade 'Fill-bounded for economic bound' when an ask was present at
--          decided_at, 'Price-only for movement only' when only a last price was);
--        - the refusal cannot be priced ('Data-blocked until refusal instrument passes': no quote at or before
--          decided_at, a quote older than the receipt-age ceiling, missing or inconsistent levels);
--        - neither level was crossed by day 14 ('pending/expired'), inside each source's data_lifecycle hot window.
--      The grade strings are KD-184 r4 line 215 verbatim (ruling N6); the CHECK holds exactly those plus the
--      pending/expired state (R-1). signal_id is NOT NULL (C-5). UNIQUE (signal_id, site, decided_at) with inserts
--      ON CONFLICT DO NOTHING: a duplicate is refused by the database and a drop shows as a missing key (OBJ-5(b)).
--      The decision fields are COPIED (R-1: copy-and-freeze), so the outcome survives the source row's removal.
--      entry_ref_receipt_age_ms is our RECEIPT age (C-8): decided_at minus the ticker snapshot's captured_at.
--      entry_ref_bid is the same snapshot's bid (Step-4 C-4, Langston 1579171070605529293), so the spread at the
--      decision is recoverable from the frozen row; NULL when Data-blocked or when the snapshot carried no bid.
--      ⚠ entry_ref_price is the ASK only on a 'Fill-bounded' row; on a 'Price-only' row it is LAST. Compute a spread
--      (entry_ref_price - entry_ref_bid) on Fill-bounded rows only — on a Price-only row that difference is last − bid.
--      Each source is read back over its own data_lifecycle hot window (Step-4 C-3), not a shared 15 days.
--      The id column exists for the B75 plain retention lane, which deletes by id in timestamp order.
--   3. Seeds two data_lifecycle constants (jsonb NUMBERS, scope '*'), both read with no code default:
--        refusal_outcome.entry_quote_max_receipt_age_ms = 75000 (C-9). BASIS: crypto ticker snapshot gaps on staging,
--          measured for the pre-audit (§3.7): p50 9.3 s, p90 70.5 s, p99 561.6 s, max 2,523.8 s. 75 s sits just above
--          the p90 gap, so a refusal is priced off a quote at most one ordinary gap old and the tail grades
--          Data-blocked instead of borrowing a minutes-old price. A Kyle/Langston dial: changing it changes only rows
--          resolved afterwards (each row stores the age it was graded at).
--        refusal_outcome.hot_retention_days = 90, read by the B75 retention sweep for the plain-lane registration this
--          batch adds (archive: true — export to warm, then delete). 90 matches switch_on_shadow_evidence. A missing
--          constant aborts the WHOLE night's sweep, so this seed lands before the registration code (dt-deploy runs
--          db:migrate before the restart).
--      ON CONFLICT DO NOTHING keeps a hand-set value; the check below refuses unless what is stored is a positive
--      jsonb number at scope '*', and exactly one data_lifecycle row exists for each name.
--
-- lock_timeout 5 s, so a wedged migration fails the deploy (dt-deploy then does not restart) instead of stalling.
-- Rollback: 2026-12-06-b-netev-refusal-outcome-rollback.sql — DEPLOY THE PREVIOUS SHA FIRST, then run that file.

BEGIN;

SET LOCAL lock_timeout = '5s';

DO $guard$
BEGIN
  IF to_regclass('public.refusal_outcome') IS NOT NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: refusal_outcome already exists';
  END IF;
  IF to_regclass('public.switch_on_shadow_evidence') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: switch_on_shadow_evidence does not exist';
  END IF;
  IF to_regclass('public.module_constants') IS NULL THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: module_constants does not exist';
  END IF;
  -- commit 1's columns must already be there: this file's columns are appended after them.
  IF (SELECT count(*) FROM pg_attribute
       WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
         AND attname IN ('signal_id', 'calibration_epoch') AND NOT attisdropped) <> 2 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: switch_on_shadow_evidence lacks signal_id/calibration_epoch (run 2026-12-06-b-netev-refusal-instrument.sql first)';
  END IF;
  IF EXISTS (SELECT 1 FROM pg_attribute
              WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
                AND attname IN ('entry_price', 'stop_price', 'target_price') AND NOT attisdropped) THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT refused: switch_on_shadow_evidence already has entry_price, stop_price or target_price';
  END IF;
END $guard$;

-- 1. C1's levels. Order matters: switch-on-evidence-sink.ts COLUMNS lists them last, in this order.
ALTER TABLE switch_on_shadow_evidence
  ADD COLUMN entry_price  NUMERIC,
  ADD COLUMN stop_price   NUMERIC,
  ADD COLUMN target_price NUMERIC;

-- 2. The outcome table.
CREATE TABLE refusal_outcome (
  id                        bigserial   PRIMARY KEY,
  -- decision fields, copied from the source row (row 125 contract, pre-audit §4)
  signal_id                 text        NOT NULL,
  evaluation_id             text,
  site                      text        NOT NULL,
  decided_at                timestamptz NOT NULL,
  symbol                    text        NOT NULL,
  asset_class               text        NOT NULL,
  strategy                  text,
  mode                      text,
  net_ev                    numeric,
  net_ev_taker              numeric,
  net_ev_maker              numeric,
  fill_policy               text,
  reason                    text,
  calibration_epoch         integer,
  source_pool               text,
  admission_basis           text,
  entry_price               numeric,
  stop_price                numeric,
  target_price              numeric,
  -- outcome fields, written once by the resolver
  grade                     text        NOT NULL,
  grade_detail              text        NOT NULL,
  entry_ref_price           numeric,
  entry_ref_bid             numeric,
  entry_ref_receipt_age_ms  bigint,
  entry_ref_max_age_ms      bigint,
  exit_reason               text,
  exit_price                numeric,
  exit_at                   timestamptz,
  fee_rate_used             numeric,
  gross                     numeric,
  fees                      numeric,
  net                       numeric,
  frozen_at                 timestamptz NOT NULL,
  CONSTRAINT refusal_outcome_site_chk  CHECK (site IN ('A0', 'A1', 'B1', 'C1')),
  CONSTRAINT refusal_outcome_grade_chk CHECK (grade IN ('Data-blocked until refusal instrument passes',
                                                        'Price-only for movement only',
                                                        'Fill-bounded for economic bound',
                                                        'pending/expired')),
  CONSTRAINT refusal_outcome_exit_chk  CHECK (exit_reason IS NULL OR exit_reason IN ('stop', 'target')),
  -- a crossed level is the only way to an exit; Data-blocked and pending/expired never carry one.
  CONSTRAINT refusal_outcome_shape_chk CHECK (
    CASE grade
      WHEN 'Fill-bounded for economic bound' THEN exit_reason IS NOT NULL AND exit_price IS NOT NULL
                                                  AND exit_at IS NOT NULL AND entry_ref_price IS NOT NULL
                                                  AND gross IS NOT NULL AND fees IS NOT NULL AND net IS NOT NULL
      WHEN 'Price-only for movement only'    THEN exit_reason IS NOT NULL AND exit_price IS NOT NULL
                                                  AND exit_at IS NOT NULL AND entry_ref_price IS NOT NULL
                                                  AND gross IS NOT NULL AND fees IS NULL AND net IS NULL
      ELSE exit_reason IS NULL AND exit_price IS NULL AND exit_at IS NULL
           AND gross IS NULL AND fees IS NULL AND net IS NULL
    END),
  CONSTRAINT refusal_outcome_identity_uniq UNIQUE (signal_id, site, decided_at)
);

-- The B75 plain lane sweeps by decided_at; the analyst reads by grade within a window.
CREATE INDEX refusal_outcome_decided_at ON refusal_outcome (decided_at);

INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
VALUES ('data_lifecycle', '*', '*', '*', '*', 'refusal_outcome.entry_quote_max_receipt_age_ms', '75000'::jsonb,
        'b-netev-refusal-instrument'),
       ('data_lifecycle', '*', '*', '*', '*', 'refusal_outcome.hot_retention_days', '90'::jsonb,
        'b-netev-refusal-instrument')
ON CONFLICT (module_name, exchange, asset_class, strategy, regime, constant_name) DO NOTHING;

DO $check$
DECLARE
  n_cons int;
  n_cols int;
  v      jsonb;
  n_seed int;
  nm     text;
BEGIN
  SELECT count(*) INTO n_cols
    FROM pg_attribute
   WHERE attrelid = 'public.switch_on_shadow_evidence'::regclass
     AND attname IN ('entry_price', 'stop_price', 'target_price') AND NOT attisdropped;
  IF n_cols <> 3 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected 3 new level columns on switch_on_shadow_evidence, found %', n_cols;
  END IF;
  SELECT count(*) INTO n_cons
    FROM pg_constraint
   WHERE conrelid = 'public.refusal_outcome'::regclass AND contype IN ('c', 'u');
  IF n_cons <> 5 THEN
    RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected 5 check/unique constraints on refusal_outcome, found %', n_cons;
  END IF;
  FOREACH nm IN ARRAY ARRAY['refusal_outcome.entry_quote_max_receipt_age_ms', 'refusal_outcome.hot_retention_days'] LOOP
    SELECT count(*) INTO n_seed
      FROM module_constants
     WHERE module_name = 'data_lifecycle' AND constant_name = nm;
    IF n_seed <> 1 THEN
      RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: expected exactly one data_lifecycle row for %, found %', nm, n_seed;
    END IF;
    SELECT value INTO v
      FROM module_constants
     WHERE module_name = 'data_lifecycle' AND exchange = '*' AND asset_class = '*' AND strategy = '*' AND regime = '*'
       AND constant_name = nm;
    IF v IS NULL OR jsonb_typeof(v) <> 'number' OR (v #>> '{}')::numeric <= 0 THEN
      RAISE EXCEPTION 'B-NETEV-REFUSAL-INSTRUMENT: % at scope * must be a positive jsonb number, found %', nm, v;
    END IF;
  END LOOP;
END $check$;

COMMIT;
