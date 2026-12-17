// Run with the path to PGlite's dist/index.js. The restore stub has no network access.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { restorePinnedWarm, restoreReviewedWarm } from './p7a_warm_pin.mjs';

const { PGlite } = await import(pathToFileURL(resolve(process.argv[2])).href);
const db = new PGlite();
const pinned = {
  table: 'crypto_perp_ticker_snap', label: '2026-09-17', sha256: 'a'.repeat(64),
  min_ts: '2026-09-17T00:00:00Z', max_ts: '2026-09-17T23:59:59Z', row_count: 7, bytes_compressed: 510,
  completeness_basis: 'source-count-matched', provenance: 'count-matched-archive',
};
const seen = [];
const locatorHash = locator => createHash('sha256').update(locator).digest('hex');
const pinnedLocator = locatorHash('supabase://fixture/pinned');
const adapter = {
  query: (sql, args) => db.query(sql, args),
  restore: async (choice, transfer) => {
    seen.push([choice.label, choice.all.length, choice.download.storage_uri]);
    assert.deepEqual(transfer, { maxBytes: 510, sha256: pinned.sha256 });
    return { kind: 'downloaded', bytes: 510, rowCount: 7 };
  },
};

async function refuses(update, pattern) {
  await db.exec('BEGIN;');
  try {
    await db.exec(update);
    await assert.rejects(restorePinnedWarm(pinned, pinnedLocator, adapter), pattern);
    assert.equal(seen.length, 1, 'refusal must reach no additional restore');
  } finally {
    await db.exec('ROLLBACK;');
  }
}

try {
  await db.exec(`
    CREATE TABLE data_archive_manifest (
      id integer, source_table text, partition_label text, tier text, state text, format text,
      storage_uri text, checksum text, row_count bigint, bytes_compressed bigint, min_ts timestamptz, max_ts timestamptz,
      completeness_basis text, original_partition_size_bytes bigint, verification_method text
    );
    CREATE TABLE data_archive_exact_evidence (
      manifest_id integer, source_table text, partition_label text, tier text, object_checksum text,
      source_row_count bigint, exported_row_count bigint, downloaded_row_count bigint
    );
    INSERT INTO data_archive_manifest VALUES
      (1, 'crypto_perp_ticker_snap', '2026-09-17', 'warm', 'active', 'jsonl.gz', 'supabase://fixture/pinned',
       repeat('a',64), 7, 510, '2026-09-17 00:00:00Z', '2026-09-17 23:59:59Z', 'source-count-matched', NULL, NULL),
      (2, 'crypto_perp_ticker_snap', '2026-09', 'warm', 'active', 'jsonl.gz', 'supabase://fixture/overlaps',
       repeat('b',64), 9, 600, '2026-09-01 00:00:00Z', '2026-09-30 23:59:59Z', 'unverified-legacy', NULL, NULL);
    INSERT INTO data_archive_exact_evidence VALUES
      (1, 'crypto_perp_ticker_snap', '2026-09-17', 'warm', repeat('a',64), 7, 7, 7);`);

  const receipt = await restorePinnedWarm(pinned, pinnedLocator, adapter);
  assert.deepEqual(seen, [['2026-09-17', 1, 'supabase://fixture/pinned']]);
  assert.equal(receipt.row_count, 7);
  assert(!JSON.stringify(receipt).includes('fixture'));

  await refuses("UPDATE data_archive_manifest SET state = 'migrating' WHERE id = 1", /manifest differs/);
  await refuses("UPDATE data_archive_manifest SET checksum = repeat('c', 64) WHERE id = 1", /manifest differs/);
  await refuses("UPDATE data_archive_manifest SET storage_uri = 'supabase://fixture/changed' WHERE id = 1", /manifest differs/);
  await refuses("UPDATE data_archive_manifest SET max_ts = max_ts - interval '1 microsecond' WHERE id = 1", /manifest differs/);
  await refuses('UPDATE data_archive_exact_evidence SET downloaded_row_count = 6 WHERE manifest_id = 1', /count proof differs/);
  await refuses("UPDATE data_archive_manifest SET tier = 'cold' WHERE id = 1", /manifest differs/);
  await refuses('DELETE FROM data_archive_manifest WHERE id = 1', /exactly one/);
  await refuses('INSERT INTO data_archive_manifest SELECT * FROM data_archive_manifest WHERE id = 1', /exactly one/);
  await assert.rejects(restorePinnedWarm({ ...pinned, provenance: 'unverified-archive' }, pinnedLocator, adapter), /evidence changed/);
  await assert.rejects(restoreReviewedWarm(Buffer.from('{}'), pinned.table, pinned.label, pinnedLocator, adapter), /plan differs/);
  assert.equal(seen.length, 1);

  await assert.rejects(restorePinnedWarm(pinned, pinnedLocator, { ...adapter, restore: async () => ({ kind: 'mismatch' }) }), /did not return/);
  const unverified = await restorePinnedWarm({
    ...pinned, label: '2026-09', sha256: 'b'.repeat(64), row_count: 9, bytes_compressed: 600,
    min_ts: '2026-09-01T00:00:00Z', max_ts: '2026-09-30T23:59:59Z',
    completeness_basis: 'unverified-legacy', provenance: 'unverified-archive',
  }, locatorHash('supabase://fixture/overlaps'), { ...adapter, restore: async () => ({ kind: 'downloaded', bytes: 600, rowCount: 9 }) });
  assert.equal(unverified.provenance, 'unverified-archive');

  console.log('PASS: selected one pinned label from overlapping dates, 10 changed or ambiguous inputs fetched nothing, rejected bad restore, preserved unverified provenance.');
} finally {
  await db.close();
}
