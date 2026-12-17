// This module takes a reader and an existing restore adapter. It opens no connection of its own.
import { createHash } from 'node:crypto';

const QUOTE_TABLES = new Set([
  'crypto_perp_ticker_snap', 'crypto_spot_ticker_snap', 'xstock_perp_ticker_snap', 'xstock_spot_ticker_snap',
]);
const P7A_PLAN_SHA256 = '40e9b3fab8cd4e64c6788727ab75fe90a5d28b629d54613f056449ff3db502cc';

const PINNED_MANIFEST = `
SELECT m.id, m.source_table, m.partition_label, m.tier, m.state, m.format,
       m.storage_uri, m.checksum, m.row_count, m.bytes_compressed, m.min_ts, m.max_ts,
       m.completeness_basis, m.original_partition_size_bytes,
       m.min_ts = $3::timestamptz AND m.max_ts = $4::timestamptz AS bounds_match,
       m.verification_method IS NOT DISTINCT FROM $5::text AS verification_matches,
       encode(sha256(convert_to(m.storage_uri, 'UTF8')), 'hex') = $6 AS locator_matches,
       e.manifest_id IS NOT NULL AS evidence_present,
       (e.source_table, e.partition_label, e.tier) =
           (m.source_table, m.partition_label, m.tier) AS evidence_identity_matches,
       e.object_checksum = m.checksum AS evidence_checksum_matches,
       e.source_row_count = m.row_count AND e.exported_row_count = m.row_count
           AND e.downloaded_row_count = m.row_count AS evidence_counts_match
FROM public.data_archive_manifest AS m
LEFT JOIN public.data_archive_exact_evidence AS e ON e.manifest_id = m.id
WHERE m.source_table = $1 AND m.partition_label = $2`;

export async function restoreReviewedWarm(planBytes, table, label, locatorSha256, adapters) {
  if (createHash('sha256').update(planBytes).digest('hex') !== P7A_PLAN_SHA256) {
    throw new Error('Extraction plan differs from the reviewed P7a output');
  }
  const request = JSON.parse(planBytes).requests.find(row => row.table === table && row.label === label);
  if (!request) {
    throw new Error('Warm object is outside the reviewed P7a extraction plan');
  }
  return restorePinnedWarm(request, locatorSha256, adapters);
}

export async function restorePinnedWarm(pin, locatorSha256, { query, restore }) {
  const { table, label, sha256, min_ts, max_ts, row_count, bytes_compressed, completeness_basis, provenance } = pin;
  if (!QUOTE_TABLES.has(table) || !/^\d{4}-\d{2}(?:-\d{2})?$/.test(label) || !/^[0-9a-f]{64}$/.test(sha256)
      || !/^[0-9a-f]{64}$/.test(locatorSha256) || !Number.isSafeInteger(row_count) || row_count <= 0
      || !Number.isSafeInteger(bytes_compressed) || bytes_compressed <= 0
      || !['unverified-archive', 'count-matched-archive'].includes(provenance)) {
    throw new Error('Invalid P7a warm archive pin');
  }

  const { rows } = await query(PINNED_MANIFEST, [
    table, label, min_ts, max_ts, pin.verification_method ?? null, locatorSha256,
  ]);
  if (rows.length !== 1) {
    throw new Error('P7a warm pin needs exactly one current manifest row');
  }
  const [row] = rows;
  if (row.source_table !== table || row.partition_label !== label || row.tier !== 'warm' || row.state !== 'active'
      || row.format !== 'jsonl.gz' || row.checksum !== sha256 || Number(row.row_count) !== row_count
      || Number(row.bytes_compressed) !== bytes_compressed || row.completeness_basis !== completeness_basis
      || row.bounds_match !== true || row.verification_matches !== true || row.locator_matches !== true) {
    throw new Error('P7a warm manifest differs from the reviewed pin');
  }

  if (provenance === 'count-matched-archive') {
    if (row.completeness_basis !== 'source-count-matched' || row.evidence_present !== true
        || row.evidence_identity_matches !== true || row.evidence_checksum_matches !== true
        || row.evidence_counts_match !== true) {
      throw new Error('P7a archive count proof differs from the reviewed pin');
    }
  } else if (row.evidence_present !== false || row.completeness_basis === 'source-count-matched') {
    throw new Error('P7a unverified archive evidence changed');
  }

  const download = { ...row, row_count, bytes_compressed };
  const result = await restore({ label, all: [download], download }, { maxBytes: bytes_compressed, sha256 });
  if (result.kind !== 'downloaded' || result.bytes !== bytes_compressed || result.rowCount !== row_count) {
    throw new Error('P7a exact restore did not return the pinned object');
  }
  return { table, label, sha256, row_count, bytes_compressed, provenance };
}
