// Run with the path to PGlite's dist/index.js. This fixture uses no staging connection.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { PGlite } = await import(pathToFileURL(resolve(process.argv[2])).href);
const db = new PGlite();
const sql = await readFile(new URL('crypto_spot_monthly_bar_metadata.txt', import.meta.url), 'utf8');
try {
  await db.exec(`
    CREATE ROLE dt_reader;
    GRANT pg_read_all_data TO dt_reader;
    CREATE TABLE public.crypto_spot_ohlc_1m (
      exchange text NOT NULL, symbol text NOT NULL, interval_begin timestamptz NOT NULL,
      volume numeric(28,8) NOT NULL, trade_count integer, arrived_at timestamptz,
      CONSTRAINT crypto_spot_ohlc_1m_symbol_interval_unique UNIQUE(symbol, interval_begin)
    ) PARTITION BY RANGE (interval_begin);
    CREATE TABLE public.crypto_spot_ohlc_1m_2026_11 PARTITION OF public.crypto_spot_ohlc_1m
      FOR VALUES FROM ('2026-11-01 00:00+00') TO ('2026-12-01 00:00+00');
    CREATE TABLE public.crypto_spot_ohlc_1m_2026_12 PARTITION OF public.crypto_spot_ohlc_1m
      FOR VALUES FROM ('2026-12-01 00:00+00') TO ('2027-01-01 00:00+00');
    CREATE INDEX crypto_spot_ohlc_1m_sym_time ON public.crypto_spot_ohlc_1m (symbol, interval_begin DESC);
    SET ROLE dt_reader;`);
  const read = async () => (await db.exec(sql)).find((result) => result.rows.length)?.rows;
  const baseline = await read();
  assert.deepEqual(baseline.map((row) => row.name), [
    'crypto_spot_ohlc_1m_2026_11',
    'crypto_spot_ohlc_1m_2026_12',
  ]);
  assert.notEqual(baseline[0].leaf_oid, baseline[1].leaf_oid);
  for (const row of baseline) {
    assert.equal(row.executing_role, 'dt_reader');
    assert(row.parent_oid);
    assert(row.leaf_oid);
    assert.equal(row.readable_fields_match, true);
    assert.deepEqual(row.matching_indexes.map((index) => index.parent_index), [
      'crypto_spot_ohlc_1m_sym_time',
      'crypto_spot_ohlc_1m_symbol_interval_unique',
    ]);
  }
  const tables = [
    'crypto_spot_ohlc_1m',
    'crypto_spot_ohlc_1m_2026_11',
    'crypto_spot_ohlc_1m_2026_12',
  ].map((name) => `public.${name}`);
  const projected = 'exchange, symbol, interval_begin, volume, trade_count, arrived_at';
  await db.exec('RESET ROLE');
  await db.exec('REVOKE pg_read_all_data FROM dt_reader');
  await db.exec(`GRANT SELECT (${projected}) ON ${tables.join(', ')} TO dt_reader`);
  await db.exec('REVOKE USAGE ON SCHEMA public FROM PUBLIC');
  await db.exec('SET ROLE dt_reader');
  const noSchemaUsage = await read();
  assert.deepEqual(noSchemaUsage.map((row) => row.readable_fields_match), [false, false], 'missing schema USAGE must fail both receipts');
  for (const table of tables) {
    await assert.rejects(db.query(`SELECT ${projected} FROM ${table} LIMIT 0`), { code: '42501' });
  }
  await db.exec('RESET ROLE');
  await db.exec('GRANT USAGE ON SCHEMA public TO dt_reader');
  await db.exec('SET ROLE dt_reader');
  assert.deepEqual(await read(), baseline);
  for (const table of tables) {
    await db.query(`SELECT ${projected} FROM ${table} LIMIT 0`);
  }
  await db.exec('RESET ROLE');
  await db.exec(`REVOKE SELECT (${projected}) ON ${tables.join(', ')} FROM dt_reader`);
  await db.exec('GRANT pg_read_all_data TO dt_reader');
  await db.exec('DROP INDEX public.crypto_spot_ohlc_1m_sym_time');
  await db.exec(`
    CREATE INDEX crypto_spot_ohlc_1m_sym_time
    ON public.crypto_spot_ohlc_1m (symbol COLLATE "C", interval_begin DESC)
  `);
  await db.exec('SET ROLE dt_reader');
  const wrongCollation = await read();
  assert.equal(wrongCollation.length, 2);
  for (const row of wrongCollation) {
    assert.deepEqual(row.matching_indexes.map((index) => index.parent_index), [
      'crypto_spot_ohlc_1m_symbol_interval_unique',
    ], 'wrong symbol collation must refuse the ordered index');
  }
  await db.exec('RESET ROLE');
  await db.exec('DROP INDEX public.crypto_spot_ohlc_1m_sym_time');
  await db.exec('CREATE INDEX crypto_spot_ohlc_1m_sym_time ON public.crypto_spot_ohlc_1m (symbol, interval_begin DESC)');
  await db.exec('SET ROLE dt_reader');
  const restored = await read();
  assert.equal(restored.length, 2);
  for (const row of restored) {
    assert.deepEqual(row.matching_indexes.map((index) => index.parent_index), [
      'crypto_spot_ohlc_1m_sym_time',
      'crypto_spot_ohlc_1m_symbol_interval_unique',
    ]);
  }
  await db.exec('RESET ROLE');
  await db.exec('ALTER TABLE public.crypto_spot_ohlc_1m DETACH PARTITION public.crypto_spot_ohlc_1m_2026_12');
  await db.exec('SET ROLE dt_reader');
  const detached = await read();
  assert.equal(detached[1].leaf_oid, null);
  assert.equal(detached[1].readable_fields_match, false);
  assert.equal(detached[1].matching_indexes, null);
  assert.equal(detached[0].matching_indexes.length, 2);
  await db.exec('RESET ROLE');
  await db.exec('DROP INDEX public.crypto_spot_ohlc_1m_sym_time; CREATE INDEX crypto_spot_ohlc_1m_sym_time ON public.crypto_spot_ohlc_1m (interval_begin, symbol)');
  await db.exec('SET ROLE dt_reader');
  const wrongIndex = await read();
  assert.equal(wrongIndex[0].matching_indexes.length, 1);
  assert.equal(wrongIndex[0].matching_indexes[0].parent_index, 'crypto_spot_ohlc_1m_symbol_interval_unique');
  await db.exec('RESET ROLE');
  await db.exec('REVOKE pg_read_all_data FROM dt_reader');
  await db.exec('SET ROLE dt_reader');
  assert.equal((await read())[0].readable_fields_match, false);
  console.log('Monthly bar metadata controls passed: exact leaves, schema USAGE, index collation, detached December, wrong index order, and missing column grants');
} catch (error) {
  console.error(error.message, error.code ?? '');
  process.exitCode = 1;
} finally {
  await db.close();
}
