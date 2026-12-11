# B-EPOCH-PARITY-FENCE — Step 6 part (b): scratch PostgreSQL 17.6 rehearsal of file A (and A2)

Row 99 · owner CC-B (NEW Claude) · Langston's Step-6 ruling `1580742017426788423`: (a) refused; (b) scratch rehearsal and (c) real `dt-deploy` approved with conditions.
This file covers **(b)**. Part (c), the staging deploy, has not happened and waits on a PM slot (see the pre-run note `STEP6_NOTE.md`).

## What ran, where, against what

| item | value |
|---|---|
| prediction committed BEFORE the run | `STEP6_NOTE.md`, commit `6d3387fd0`, 2026-12-11T00:50:44Z — "predicted NOTICE 28" |
| run started / ended (Helsinki `date -u`) | 2026-12-11T00:55:13Z / 00:55:16Z; proof read 00:56:01Z |
| host | Helsinki `dawntrader-agent`, one throwaway container `ccb-bepf-scratch` (wrench call `1580749477613011096`, Infra Claude named), removed with its image afterwards |
| scratch server | `postgres:17.6` image `sha256:00bc86618629…`, `PostgreSQL 17.6 (Debian 17.6-2.pgdg13+1) on x86_64` |
| staging server (read via `dt-sql`) | `show server_version` = 17.6, `aarch64-unknown-linux-gnu` |
| migration files | read from `origin/migration/aws-supabase` at `0f8546e59`; sha256 on Helsinki equal to the blobs at that ref: A `d593d965…`, a-rollback `6c47b58c…`, A2 `832c9142…`, A2-rollback `ab13753e…` |
| how each file was sent | as ONE query string (`psql -c "$(cat file)"`), the same simple-query batch `scripts/db-migrate.ts:194` sends with `client.query(sql)`; on success the runner's ledger insert (`:195`, `INSERT INTO _migrations (name) … ON CONFLICT DO NOTHING`) was run as a separate statement, as the runner does |

## The seed — exported from staging through `dt-sql` (read-only), all in `step6_scratch/`

| export | content | rows |
|---|---|---|
| `bepf_mc.csv` | **UNFILTERED** `module_constants WHERE module_name='calibration_epoch'`, every column | 8 |
| `bepf_mig.csv` | `_migrations` name, `applied_at` to the microsecond in UTC, checksum (the table has no id column) | 234 |
| `bepf_cols.csv` | `information_schema.columns` for `_migrations`, `module_constants`, `closed_trades`, `active_open_positions`, `vts_open_trades` | 178 |
| `bepf_cons.csv`, `bepf_enums.csv` | the tables' constraints; the four enum types the columns use | 9, 41 |

`bepf_gen.py` turns these into `bepf_seed.sql` (CREATE TYPE / CREATE TABLE from the catalogue, the constraints, the 8 + 234 rows, and 6 synthetic `vts_open_trades` rows: four shadow paper rows, three closed and one open, plus one closed and one open non-shadow row). Seeded `base` read back 8 / 234 / 6.

## Langston's conditions, one by one

| # | condition | result | where |
|---|---|---|---|
| 1 | write 28 before running | done, `6d3387fd0` 00:50:44Z, run 00:55:13Z | `STEP6_NOTE.md` |
| 2 | seed from an UNFILTERED calibration_epoch export | 8 rows, all cells, no WHERE beyond the module name | `bepf_mc.csv` |
| 3 | `_migrations` name + applied_at full precision, plus the column catalogue | done | `bepf_mig.csv`, `bepf_cols.csv` |
| 4 | PG 17.6 both sides | 17.6 / 17.6 (architecture differs, see limits) | above |
| 5a | **negative control 1** — drop one of the 13 guarded migrations ⇒ guard RAISEs naming it | deleted `2026-09-11-b-xstock-fee-contract.sql` from copy `nc1`. **`ERROR:  B-EPOCH-PARITY-FENCE refused: epoch migrations not applied: 2026-09-11-b-xstock-fee-contract.sql` · `exit=1`** | run log §1 |
| 5b | **negative control 2** — bump one value by 1 ⇒ `$check$` RAISEs "ledger end differs from the live epoch" | set `vts/xstock_spot` 11 → 12 on copy `nc2`. **`ERROR:  B-EPOCH-PARITY-FENCE: ledger end differs from the live epoch: vts\|xstock_spot live 12 ledger 11` · `exit=1`** (it ran past `INSERT 0 28` and both column drops before refusing) | run log §2 |
| 5c | both roll back clean | schema dump of `nc1` and `nc2` equal to `base` except pg_dump's random `\restrict` token on lines 5 and 372; data equal to `base` apart from each control's own edit (nc1 233 migrations and the named row absent; nc2 the one bumped cell); `vts_open_trades` row hash equal; `calibration_epoch_boundaries` absent | proof log |
| 6 | A → a-rollback → A | **A: `NOTICE:  B-EPOCH-PARITY-FENCE: calibration_epoch_boundaries back-filled with 28 rows` · `COMMIT` · `exit=0`.** a-rollback: `DROP TABLE`, 5 × `ALTER TABLE`, `DELETE 1`, `COMMIT`, `exit=0`. **A again: same NOTICE 28, `exit=0`.** | run log §3-5 |
| 7 | quote psql verbatim with exit status | every statement tag and exit code is in the log, unedited | `STEP6_SCRATCH_RUN.log` |

**Per-cell ledger after A** (rows / final epoch; sum 28, each final equal to the live value): live/\* 2/2 · live/xstock_spot 1/3 · paper_sim/\* 2/2 · paper_sim/crypto_spot 1/3 · paper_sim/xstock_spot 6/8 · vts/\* 3/3 · vts/crypto_spot 5/8 · vts/xstock_spot 8/11.

**A2 (not a Langston condition; run because it is the next file in the deploy):** `UPDATE 3` (closed shadow), `NOTICE:  B-EPOCH-PARITY-FENCE A2: shadow rows by source: paper_sim 4, live 0`, `UPDATE 1` (open shadow), `COMMIT`, `exit=0`; the two non-shadow rows stayed `vts`; the source CHECK went `validated=false` → `true`. Recovery order A2-rollback (`UPDATE 4`, `DELETE 1`, `exit=0`) then a-rollback (`exit=0`).

**End state of `main` after A → rollback → A → A2 → A2-rollback → rollback:** data equal to `base` (migrations 234, same hash; module_constants same hash; vts rows same hash; boundaries table absent). Schema equal except one thing, below.

## What the rehearsal found that is worth recording

1. **The rollback restores `calibration_state` at the END of the column list, not its original position** (`closed_trades`, `active_open_positions`; `vts_open_trades` never loses it). Same name, type, default and NOT NULL. Consequence checked: (i) the three direct `INSERT INTO` either table at the ref all name their columns (`git grep` at `origin/migration/aws-supabase`; a positional `INSERT … VALUES`/`SELECT` pattern matched zero), and Drizzle addresses columns by name; (ii) **every staging row holds the value the rollback re-creates** — `dt-sql` 2026-12-11: closed_trades 2,522 rows all `pre_calibration_xstock_2026_05`, active_open_positions 16 all the same, vts_open_trades 295,135 all the same. ⇒ the drop loses no information and the rollback is lossless for data. Disposition: no work, recorded here and to carry into the Step-10 rollback note.
2. **A2-rollback leaves the source CHECK validated.** By design: the rollback writes `'vts'`, which the CHECK allows, and a-rollback drops the constraint with the column. Disposition: no work.
3. My first fingerprint query referenced `calibration_source` inside a subquery and therefore failed to parse wherever that column did not exist (eight `ERROR: column "calibration_source" does not exist` lines in the run log, all from `fp.sql`, none from a migration file). The clean-rollback proof for those points is the separate schema-dump and data-hash read in `STEP6_SCRATCH_PROOF.log`.

## Limits — what this rehearsal does NOT establish

- **Scale and locking under load.** The scratch trade tables are empty (closed_trades 0, active_open_positions 0, vts 6 synthetic). Staging has 2,522 / 16 / 295,135 rows and a live engine. `ADD COLUMN … NOT NULL DEFAULT <constant>` and `DROP COLUMN` are catalogue-only in PG 17, but each takes an ACCESS EXCLUSIVE lock on three hot tables under `lock_timeout '5s'`; if the engine holds a conflicting lock longer than that, A fails. The rehearsal shows a failure inside A rolls back clean (control 2 failed after its column work), not that A will get its locks. The deploy window in `STEP6_NOTE.md` (outside 02:00-04:30Z, no `b75-retention-sweep` running) is the mitigation.
- **Other objects.** The scratch database holds only the five tables. On staging, `pg_depend` showed the only dependents on `calibration_state` are its column defaults, with no index and no user trigger on the three tables (read 2026-12-11 through `dt-sql`). Views or functions that reference the columns by text are not caught by `pg_depend` on a function body.
- **Shadow population.** A2's `live 0` on staging is the prediction from the pre-run note; the rehearsal's `paper_sim 4` is the synthetic rows only.
- **Moving inputs.** 28 is computed from the 8 live values and the `_migrations` timestamps as exported. A new epoch bump or a guarded migration landing before the deploy changes the count; re-read the 8 rows immediately before `dt-deploy`.
- **Architecture.** Scratch x86_64, staging aarch64. No SQL in these files depends on it.
