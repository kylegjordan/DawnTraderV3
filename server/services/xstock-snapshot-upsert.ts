/**
 * B-XSTOCK-BAR-AVAILABILITY Step 9 (RUNNING_ISSUES #707, 2026-12-24 item) - the snapshot UPSERT statements, one
 * builder per writer kind, shared by every writer so the statement a real-PostgreSQL test runs is the statement
 * production runs.
 *
 * TWO KINDS OF WRITER SHARE THE 15m/60m SNAPSHOT ROWS:
 *  - LEGACY: the live write-back (`xstock-ohlc-cache.ts` writeBackSnapshot, on the scanner/RTB path until P8) and the
 *    Fri-close / Sun-reopen prewarm (`scripts/b-new-34b-prewarm-snapshot.ts` upsertLegacySnapshot). They carry
 *    OHLCV only and no availability evidence.
 *  - CERTIFIED: `xstock-ohlc-cache.ts` writeBackAvailabilitySnapshot, which writes a row together with the aggregate
 *    revision and availability certificate it was built from.
 *
 * WHY THE LEGACY STATEMENT SKIPS A CERTIFIED ROW: `guard_xstock_snapshot_revision_link`
 * (drizzle/migrations/2026-10-14-b-xstock-bar-availability-aggregate.sql) refuses, on a row whose
 * aggregate_revision_id is set, both discarding that identity and changing the row's content without rotating the
 * revision. A legacy write that disagrees with a certified row is therefore refused by the database, and since each
 * legacy write is ONE multi-row statement, every other row in that statement is lost with it. Only the certified
 * writer may change a certified row; the legacy statement leaves such rows exactly as they are (the pre-audit's
 * requirement that write-back preserves the aggregate revision, B_XSTOCK_BAR_AVAILABILITY_PRE_AUDIT.md:229).
 * A skipped row's captured_at is not refreshed; captured_at on these tables is read only as a field of the
 * retention checksum (`data-archive/xstock-snapshot-retention.ts`).
 *
 * Callers supply the VALUES list already rendered (literals or $n placeholders); the table name is validated
 * against the two snapshot tables because it is interpolated as an identifier.
 */
import type { XstockSnapshotTable } from './xstock-snapshot-policy.js';

const SNAPSHOT_TABLES: ReadonlySet<string> = new Set<XstockSnapshotTable>([
  'xstock_spot_ohlc_15m_snapshot',
  'xstock_spot_ohlc_60m_snapshot',
]);

function assertSnapshotStatementInputs(tableName: string, valuesSql: string): void {
  if (!SNAPSHOT_TABLES.has(tableName)) {
    throw new Error(`[B-XSTOCK-BAR-AVAILABILITY] snapshot upsert refused for unknown table ${tableName}`);
  }
  if (valuesSql.trim() === '') {
    throw new Error('[B-XSTOCK-BAR-AVAILABILITY] snapshot upsert refused with an empty VALUES list');
  }
}

export interface LegacySnapshotUpsertOptions {
  /**
   * true for the prewarm, which counts the source bars; false for the live write-back, which writes 0 on insert as
   * a "not freshly counted" sentinel and must not overwrite a prewarm's real count on conflict.
   */
  writesSourceBarCount: boolean;
}

/** VALUES tuples: (symbol, bucket_ts, open, high, low, close, volume, source_bar_count). */
export function buildLegacySnapshotUpsertSql(
  tableName: string,
  valuesSql: string,
  options: LegacySnapshotUpsertOptions,
): string {
  assertSnapshotStatementInputs(tableName, valuesSql);
  const sourceBarCount = options.writesSourceBarCount
    ? '\n  source_bar_count = EXCLUDED.source_bar_count,'
    : '';
  return `INSERT INTO ${tableName} AS cur
  (symbol, bucket_ts, open, high, low, close, volume, source_bar_count)
VALUES ${valuesSql}
ON CONFLICT (symbol, bucket_ts) DO UPDATE SET
  open = EXCLUDED.open,
  high = EXCLUDED.high,
  low = EXCLUDED.low,
  close = EXCLUDED.close,
  volume = EXCLUDED.volume,${sourceBarCount}
  captured_at = NOW()
WHERE cur.aggregate_revision_id IS NULL`;
}

/**
 * VALUES tuples: (symbol, bucket_ts, open, high, low, close, volume, source_bar_count, aggregate_revision_id,
 * aggregate_hash, source_revision_set_hash, source_max_visible_by, source_max_visible_seq, read_observed_at,
 * read_observed_seq, certificate_primary_identity, availability_contract_version, eligibility_state).
 * Moved verbatim from writeBackAvailabilitySnapshot: a row re-written under the SAME revision keeps its original
 * read observation; a new revision replaces it.
 */
export function buildCertifiedSnapshotUpsertSql(tableName: string, valuesSql: string): string {
  assertSnapshotStatementInputs(tableName, valuesSql);
  return `INSERT INTO ${tableName} AS cur (
  symbol, bucket_ts, open, high, low, close, volume, source_bar_count,
  aggregate_revision_id, aggregate_hash, source_revision_set_hash,
  source_max_visible_by, source_max_visible_seq, read_observed_at,
  read_observed_seq, certificate_primary_identity,
  availability_contract_version, eligibility_state
) VALUES ${valuesSql}
ON CONFLICT (symbol, bucket_ts) DO UPDATE SET
  open = EXCLUDED.open,
  high = EXCLUDED.high,
  low = EXCLUDED.low,
  close = EXCLUDED.close,
  volume = EXCLUDED.volume,
  source_bar_count = EXCLUDED.source_bar_count,
  aggregate_revision_id = EXCLUDED.aggregate_revision_id,
  aggregate_hash = EXCLUDED.aggregate_hash,
  source_revision_set_hash = EXCLUDED.source_revision_set_hash,
  source_max_visible_by = EXCLUDED.source_max_visible_by,
  source_max_visible_seq = EXCLUDED.source_max_visible_seq,
  read_observed_at = CASE
    WHEN cur.aggregate_revision_id = EXCLUDED.aggregate_revision_id
      THEN cur.read_observed_at
    ELSE EXCLUDED.read_observed_at
  END,
  read_observed_seq = CASE
    WHEN cur.aggregate_revision_id = EXCLUDED.aggregate_revision_id
      THEN cur.read_observed_seq
    ELSE EXCLUDED.read_observed_seq
  END,
  certificate_primary_identity = CASE
    WHEN cur.aggregate_revision_id = EXCLUDED.aggregate_revision_id
      THEN cur.certificate_primary_identity
    ELSE EXCLUDED.certificate_primary_identity
  END,
  availability_contract_version = EXCLUDED.availability_contract_version,
  eligibility_state = EXCLUDED.eligibility_state,
  captured_at = NOW()`;
}
