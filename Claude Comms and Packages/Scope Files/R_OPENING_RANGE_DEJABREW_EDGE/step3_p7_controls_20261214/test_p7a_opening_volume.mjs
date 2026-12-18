// Run with the path to PGlite's dist/index.js. This fixture has no external data connection.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { PGlite } = await import(pathToFileURL(resolve(process.argv[2])).href);
const fixtureDir = dirname(fileURLToPath(import.meta.url));
const db = new PGlite();
const table = 'crypto_spot_ohlc_1m';
const november = table + '_2026_11';
const december = table + '_2026_12';
const orderedDec = december + '_symbol_interval_begin_idx';
const renderer = `
import json, sys
from p7a_opening_volume import render_query
print(render_query(**json.loads(sys.argv[1])), end="")
`;
const verifier = `
import json, sys
from p7a_opening_volume import verify_readback
print(json.dumps(verify_readback(sys.stdin.read(), exit_status=0, comparable=True, **json.loads(sys.argv[1]))))
`;
const invokeOptions = { cwd: fixtureDir, encoding: 'utf8' };

function csvField(value) {
  if (value === null) return '';
  const text = String(value);
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

function envelope(result) {
  const fields = result.fields.map(field => field.name);
  return ['BEGIN', 'SET', 'SET', 'SET', 'SET', 'SET', fields.join(','),
    ...result.rows.map(row => fields.map(field => csvField(row[field])).join(',')), 'COMMIT', ''].join('\n');
}

async function statementResult(sql) {
  const start = 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;';
  assert(sql.startsWith(start));
  const fixtureSql = start + '\nSET LOCAL SESSION AUTHORIZATION dt_reader;' + sql.slice(start.length);
  try {
    const results = await db.exec(fixtureSql, { parsers: { 1184: value => value } });
    return results.find(result => result.fields.length > 0);
  } catch (error) {
    await db.exec('ROLLBACK');
    throw new Error(`Fixture statement failed (${error.code} at ${error.position}): ${error.message}`);
  } finally {
    await db.exec("SET SESSION AUTHORIZATION 'postgres'");
  }
}

async function oid(name) {
  const result = await db.query('SELECT pg_catalog.to_regclass($1)::oid AS oid', [name]);
  assert(Number.isInteger(result.rows[0].oid));
  return result.rows[0].oid;
}

try {
  await db.exec(`
    CREATE ROLE dt_reader;
    CREATE TABLE ${table} (
      exchange text NOT NULL, symbol text NOT NULL, interval_begin timestamptz NOT NULL,
      volume numeric(28,8) NOT NULL, trade_count integer, arrived_at timestamptz,
      CONSTRAINT ${table}_symbol_interval_unique UNIQUE (symbol, interval_begin)
    ) PARTITION BY RANGE (interval_begin);
    CREATE INDEX ${table}_sym_time ON ${table} (symbol, interval_begin DESC);
    CREATE TABLE ${november} PARTITION OF ${table}
      FOR VALUES FROM ('2026-11-01T00:00:00Z') TO ('2026-12-01T00:00:00Z');
    CREATE TABLE ${december} PARTITION OF ${table}
      FOR VALUES FROM ('2026-12-01T00:00:00Z') TO ('2027-01-01T00:00:00Z');
    GRANT pg_read_all_data TO dt_reader;
    INSERT INTO ${table} VALUES
      ('kraken', 'BTC/USD', '2026-11-03T14:30:00Z', 1, 2, '2026-11-03T14:45:00Z'),
      ('kraken', 'ETH/USD', '2026-11-03T14:30:00Z', 0, 1, NULL),
      ('kraken-futures', 'ETH/USD', '2026-11-03T14:31:00Z', 90, 1, NULL),
      ('kraken', 'BTC/USD', '2026-12-02T14:44:00Z', 2, 1, NULL),
      ('kraken', 'BTC/USD', '2026-12-02T14:45:00Z', 80, 1, NULL);
  `);
  const binding = {
    parent_oid: await oid(table),
    parent_indexes: [await oid(table + '_sym_time'), await oid(table + '_symbol_interval_unique')],
    leaves: {
      '2026-11': [await oid(november), await oid(november + '_symbol_interval_begin_idx'),
        await oid(november + '_symbol_interval_begin_key')],
      '2026-12': [await oid(december), await oid(orderedDec), await oid(december + '_symbol_interval_begin_key')],
    },
  };
  const args = JSON.stringify(binding);
  const sql = execFileSync('python', ['-B', '-c', renderer, args], invokeOptions);
  const result = await statementResult(sql);
  assert.equal(result.rows.length, 632);
  assert.equal(result.rows.filter(row => row.visible_rows === 0).length, 627);
  const receipt = JSON.parse(execFileSync('python', ['-B', '-c', verifier, args],
    { ...invokeOptions, input: envelope(result) }));
  assert.equal(receipt.minutes.length, 630);
  assert.deepEqual(receipt.minutes.filter(row => row.visible_rows === '1').map(row => row.volume),
    ['1.00000000', '2.00000000', '0.00000000']);
  assert.equal(receipt.comparisons[0].active_proxy, null);

  await db.exec(`ALTER INDEX ${orderedDec} RENAME TO alternate_december_index`);
  const altered = await statementResult(sql);
  assert.equal(altered.rows.length, 2);
  assert(altered.rows.every(row => row.kind === 'route'));
  const refused = spawnSync('python', ['-B', '-c', verifier, args], { ...invokeOptions, input: envelope(altered) });
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /monthly indexes differ/);
  await db.exec(`ALTER INDEX alternate_december_index RENAME TO ${orderedDec}`);
  assert.equal((await statementResult(sql)).rows.length, 632);

  await db.exec(`ALTER TABLE ${december} ENABLE ROW LEVEL SECURITY`);
  await assert.rejects(() => statementResult(sql), /query would be affected by row-level security/);
  await db.exec(`ALTER TABLE ${december} DISABLE ROW LEVEL SECURITY`);
  assert.equal((await statementResult(sql)).rows.length, 632);

  await db.exec(`ALTER TABLE ${table} DETACH PARTITION ${december}`);
  const detached = await statementResult(sql);
  assert.equal(detached.rows.length, 2);
  assert(detached.rows.every(row => row.kind === 'route'));
  console.log('Opening-volume SQL fixture passed: 630 keys, 3 retained, 627 no-row. Rename, detach and row security failed closed.');
} catch (error) {
  console.error(error.message, error.code ?? '');
  process.exitCode = 1;
} finally {
  await db.close();
}
