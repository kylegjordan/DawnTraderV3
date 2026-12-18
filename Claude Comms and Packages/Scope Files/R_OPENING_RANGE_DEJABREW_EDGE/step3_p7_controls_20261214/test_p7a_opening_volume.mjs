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
const planRenderer = `
import json, sys
from p7a_opening_volume_plan import render_plan_query
print(render_plan_query(**json.loads(sys.argv[1])), end="")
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

async function statementResults(sql) {
  const start = 'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;';
  assert(sql.startsWith(start));
  const fixtureSql = start + '\nSET LOCAL SESSION AUTHORIZATION dt_reader;' + sql.slice(start.length);
  try {
    const results = await db.exec(fixtureSql, { parsers: { 1184: value => value } });
    return results.filter(result => result.fields.length > 0);
  } catch (error) {
    await db.exec('ROLLBACK');
    throw new Error(`Fixture statement failed (${error.code} at ${error.position}): ${error.message}`);
  } finally {
    await db.exec("SET SESSION AUTHORIZATION 'postgres'");
  }
}

async function statementResult(sql) {
  const [result] = await statementResults(sql);
  return result;
}

function* planNodes(node) {
  yield node;
  for (const child of node.Plans ?? []) yield* planNodes(child);
}

function assertExactIndexOperands(node) {
  const suffix = node['Relation Name'] === november ? '' : '_1';
  const bar = `bar${suffix}`;
  const key = `k${suffix}`;
  assert.equal(node['Index Cond'],
    `((${bar}.symbol = ${key}.symbol) AND (${bar}.interval_begin = ${key}.interval_begin))`);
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

  // Both market leaf scans must stay bounded in the exact plan-only statement.
  await db.exec(`
    INSERT INTO ${table}
    SELECT 'kraken', 'CONTROL/USD', d + n * interval '1 minute', 1, 1, NULL
    FROM unnest(ARRAY['2026-11-03T00:00:00Z'::timestamptz, '2026-12-02T00:00:00Z'::timestamptz]) AS d
    CROSS JOIN generate_series(0, 19999) AS n;
    ANALYZE ${table};
  `);
  const planSql = execFileSync('python', ['-B', '-c', planRenderer, args], invokeOptions).replaceAll('\r\n', '\n');
  const planPrefix = 'EXPLAIN (ANALYZE FALSE, VERBOSE TRUE, SETTINGS FALSE, FORMAT JSON)\n';
  const acquisitionLf = sql.replaceAll('\r\n', '\n');
  const acquisitionBody = acquisitionLf.slice(acquisitionLf.indexOf('\n\n') + 2, -'\n\nCOMMIT;\n'.length);
  assert(planSql.includes(planPrefix + acquisitionBody + '\n\nWITH metadata'));
  const planResults = await statementResults(planSql);
  assert.equal(planResults.length, 3);
  const [before, explanation, after] = planResults;
  assert.equal(before.rows.length, 2);
  assert.equal(after.rows.length, 2);
  assert(before.rows.every(row => row.phase === 'before'));
  assert.deepEqual(after.rows, before.rows.map(row => ({ ...row, phase: 'after' })));
  assert(before.rows.every(row => row.route_witness.executing_role === 'dt_reader'
    && row.route_witness.login_role === 'dt_reader' && row.route_witness.readable_fields_match === true
    && row.parent_row_security === false && row.leaf_row_security === false));
  assert.equal(explanation.rows.length, 1);
  const nodes = [...planNodes(explanation.rows[0]['QUERY PLAN'][0].Plan)];
  assert(nodes.every(node => !Object.keys(node).some(key => key.startsWith('Actual '))));
  const leafScans = nodes.filter(node => node['Relation Name']?.startsWith(table));
  assert.deepEqual(leafScans.map(node => node['Relation Name']).sort(), [november, december]);
  for (const node of leafScans) {
    const leaf = node['Relation Name'];
    const witness = before.rows.find(row => row.route_witness.name === leaf).route_witness;
    assert.equal(node['Schema'], 'public');
    assert.equal(node['Node Type'], 'Index Scan');
    assert(witness.matching_indexes.some(index => index.leaf_index === node['Index Name']));
    assertExactIndexOperands(node);
  }
  const shiftedPlanSql = planSql.replaceAll('bar.interval_begin = k.interval_begin',
    "bar.interval_begin = k.interval_begin + interval '1 minute'");
  assert.notEqual(shiftedPlanSql, planSql);
  const [, shiftedExplanation] = await statementResults(shiftedPlanSql);
  const shiftedScans = [...planNodes(shiftedExplanation.rows[0]['QUERY PLAN'][0].Plan)]
    .filter(node => node['Relation Name']?.startsWith(table));
  assert.deepEqual(shiftedScans.map(node => node['Relation Name']).sort(), [november, december]);
  for (const node of shiftedScans) {
    assert.equal(node['Node Type'], 'Index Scan');
    assert.match(node['Index Cond'], /interval_begin\s*=\s*.*'00:01:00'/);
    assert.throws(() => assertExactIndexOperands(node), { code: 'ERR_ASSERTION' });
  }
  const broadPlanSql = planSql.replace(planPrefix, `SET LOCAL enable_indexscan = off;
SET LOCAL enable_indexonlyscan = off;
SET LOCAL enable_bitmapscan = off;
${planPrefix}`);
  const [, broadExplanation] = await statementResults(broadPlanSql);
  const broadNodes = [...planNodes(broadExplanation.rows[0]['QUERY PLAN'][0].Plan)];
  assert.deepEqual(broadNodes.filter(node => node['Node Type'] === 'Seq Scan' &&
    node['Relation Name']?.startsWith(table)).map(node => node['Relation Name']).sort(), [november, december]);
  console.log('Plan-only fixture passed: two exact indexed probes and matching witnesses. Both shifted operands and both broad scans were distinguished.');

  await db.exec(`ALTER INDEX ${orderedDec} RENAME TO alternate_december_index`);
  const altered = await statementResult(sql);
  assert.equal(altered.rows.length, 2);
  assert(altered.rows.every(row => row.kind === 'route'));
  const refused = spawnSync('python', ['-B', '-c', verifier, args], { ...invokeOptions, input: envelope(altered) });
  assert.equal(refused.status, 1);
  assert.match(refused.stderr, /monthly indexes differ/);
  const [alteredPlanWitness] = await statementResults(planSql);
  const decemberWitness = alteredPlanWitness.rows.find(row => row.route_witness.name === december);
  assert(decemberWitness.route_witness.matching_indexes.some(index =>
    index.leaf_index === 'alternate_december_index' && Number(index.leaf_index_oid) === binding.leaves['2026-12'][1]));
  await db.exec(`ALTER INDEX alternate_december_index RENAME TO ${orderedDec}`);
  assert.equal((await statementResult(sql)).rows.length, 632);

  await db.exec(`ALTER TABLE ${december} ENABLE ROW LEVEL SECURITY`);
  await assert.rejects(() => statementResult(sql), /query would be affected by row-level security/);
  await assert.rejects(() => statementResults(planSql), /query would be affected by row-level security/);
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
