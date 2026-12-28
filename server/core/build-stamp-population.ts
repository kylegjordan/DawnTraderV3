/**
 * B-MEASUREMENT-BUILD-STAMP P-5 / P-9 (pre-audit A-2.2, §AUDIT AIDS blind-spot 1): THE ONE POPULATION LIST.
 *
 * Every record table from which a measurement can be derived, by how it carries the writing process's boot reference
 * (`writer_boot_id`, joined to `process_boots.boot_id` for the build). The migration's post-condition, the P-9 NULL read
 * and the writers' agreement test are all checked against THIS list (`build-stamp-population.test.ts` reads the
 * migration text and fails if the two disagree), so a table cannot be on one and not the other.
 *
 * Three roles, each a measured fact at the ref (catalog `docs/database-map/catalog.json` 2026-11-24 plus the migrations
 * that created later tables):
 *  - ADDED_TABLES: gain `writer_boot_id uuid` (nullable, no default) in `2026-12-28-b-measurement-build-stamp.sql`.
 *  - CARRIED_TABLES: already carry `writer_boot_id uuid NOT NULL` (B-XSTOCK-BAR-AVAILABILITY), written from
 *    `XSTOCK_BAR_WRITER_BOOT_ID`, which becomes the process boot id after #707 serves (P-2). No column is added.
 *  - BOOT_RECORD_TABLES: one row per boot; the row's own `boot_id` IS the reference (P-2), so no second column.
 *
 * Excluded from the population, with the reason (A-2.2 lists the rest):
 *  - `calibration_epoch_boundaries`: written only by SQL migrations (every INSERT is in `drizzle/migrations/`), never by
 *    a process, so no process boot can name it; its writer is the `_migrations` ledger row.
 */

/** Gain `writer_boot_id` in this batch's migration. Order is the migration's order (trade lane first). */
export const ADDED_TABLES = [
  // trade lane
  'closed_trades',
  'active_open_positions',
  'active_trade_logs',
  'execution_attempt_audit',
  'exit_decision_archive',
  'exit_strategy_alternates',
  'regime_factor_alternates',
  'decision_quality_audit',
  'trade_excursion_record',
  // VTS
  'vts_open_trades',
  'rtb_shadow_pairings',
  // signal archive
  'signal_eval_archive',
  'signal_eval_provenance',
  'switch_on_shadow_evidence',
  'pair_scan_archive',
  'macro_feed_archive',
  // decision ledgers
  'amr_decision_ledger',
  'filter_diagnostics',
  // market captures
  'crypto_spot_ticker_snap',
  'crypto_perp_ticker_snap',
  'xstock_spot_ticker_snap',
  'xstock_perp_ticker_snap',
  'crypto_spot_ohlc_1m',
  'crypto_perp_ohlc_1m',
  'xstock_spot_ohlc_1m',
  'xstock_perp_ohlc_1m',
  // already build-stamped, gain the boot reference
  'cost_environment_snapshots',
  'data_archive_exact_evidence',
] as const;

/** Already carry `writer_boot_id uuid NOT NULL`; the migration asserts it and adds nothing. */
export const CARRIED_TABLES = [
  'xstock_bar_projection_flush_admission',
  'xstock_bar_projection_flush_completion',
  'xstock_bar_revision_event',
] as const;

/** One row per boot; `boot_id` is the reference. */
export const BOOT_RECORD_TABLES = [
  'crypto_recorder_boots',
  'xstock_bar_writer_boot_start',
  'xstock_bar_writer_handoff',
] as const;

/** Every table whose rows must name their writer's boot through `writer_boot_id` (the P-9 read's population). */
export const STAMPED_TABLES: readonly string[] = [...ADDED_TABLES, ...CARRIED_TABLES];

/**
 * Tables that carry the column but whose writer does NOT stamp it in this batch, each with its reason. ONE list: the
 * writers test (`b-measurement-build-stamp-writers.test.ts`) fences each entry as unstamped, and the P-9 read below
 * excludes exactly these, so a table can only leave the read by being named here (Langston Step 4 gate A, the fold).
 */
export const NOT_STAMPED_TABLES: Readonly<Record<string, string>> = {
  xstock_spot_ohlc_1m:
    "its only writer is #707's database function; redefining it is outside #707's release (KD-284, pre-audit §0 item 6). " +
    "Each row is traceable through its winning revision's event row, which carries the bar writer's boot id (A-2.8).",
};

/** The P-9 read's population: every stamped table except the ones named in NOT_STAMPED_TABLES. */
export const P9_READ_TABLES: readonly string[] = STAMPED_TABLES.filter((t) => !(t in NOT_STAMPED_TABLES));

const SQL_IDENT = /^[a-z_][a-z0-9_]*$/;

/**
 * P-9 (pre-audit A-2.1, R-4, R-6): the Step-7 read — per population table, rows written since the release and how many
 * of them carry no stamp. `writeTimeColumn` names each table's write-time column; R-6 confirms each is set by the writer
 * before the read runs. Refuses unless its keys are EXACTLY P9_READ_TABLES, so a table added to the population without a
 * column, or a column given for a table outside it, stops the read instead of narrowing it. `written` is each row's own
 * positive control: a table with no rows since the release cannot show a missed writer, and the read says so.
 */
export function buildP9ReadSql(sinceIso: string, writeTimeColumn: Readonly<Record<string, string>>): string {
  if (!Number.isFinite(Date.parse(sinceIso))) throw new Error(`P-9 read: since is not a timestamp: ${JSON.stringify(sinceIso)}`);
  const given = Object.keys(writeTimeColumn).sort();
  const want = [...P9_READ_TABLES].sort();
  const missing = want.filter((t) => !given.includes(t));
  const extra = given.filter((t) => !want.includes(t));
  if (missing.length || extra.length) {
    throw new Error(`P-9 read: write-time columns must cover exactly P9_READ_TABLES; missing [${missing.join(', ')}], not in the population [${extra.join(', ')}]`);
  }
  const since = new Date(sinceIso).toISOString();
  return P9_READ_TABLES.map((t) => {
    const c = writeTimeColumn[t];
    if (!SQL_IDENT.test(t) || !SQL_IDENT.test(c)) throw new Error(`P-9 read: not a plain identifier: ${t}.${c}`);
    return `SELECT '${t}' AS table_name, count(*) AS written, count(*) FILTER (WHERE writer_boot_id IS NULL) AS unstamped ` +
      `FROM public.${t} WHERE ${c} >= '${since}'::timestamptz`;
  }).join('\nUNION ALL\n') + ';';
}

export const BUILD_STAMP_MIGRATION = '2026-12-28-b-measurement-build-stamp.sql';
