// Run with the path to PGlite's dist/index.js. This fixture uses no staging connection.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { PGlite } = await import(pathToFileURL(resolve(process.argv[2])).href);
const db = new PGlite();
const fixture = mkdtempSync(join(tmpdir(), 'dt-p7a-hot-'));
const specPath = join(fixture, 'hot.json');
const readbackPath = join(fixture, 'readback.csv');
const renderer = join(dirname(fileURLToPath(import.meta.url)), 'p7a_hot_query.py');
const fixtureApi = `
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(sys.argv[1]).parent))
from p7a_hot_query import render_query, verify_readback
spec = json.loads(Path(sys.argv[2]).read_bytes())
oid = int(sys.argv[3])
if len(sys.argv) == 4:
    print(render_query(spec, pinned_oid=oid), end='')
else:
    print(json.dumps(verify_readback(spec, Path(sys.argv[4]).read_text(),
                                     exit_status=int(sys.argv[5]), pinned_oid=oid)))
`;
const spec = {
  table: 'crypto_perp_ticker_snap',
  leaf_schema: 'public',
  leaf_name: 'crypto_perp_ticker_snap_2026_11_17',
  partition_bound: "FOR VALUES FROM ('2026-11-17 00:00:00+00') TO ('2026-11-18 00:00:00+00')",
  windows: ['PF_ETHUSD', 'PF_XBTUSD'].map(symbol => ({
    symbol, date: '2026-11-17', win_from: '2026-11-17 14:28:00', win_to: '2026-11-17 17:35:00',
  })),
};
const fields = 'route_ok,windows,leaf_oid,window_results,exchange,symbol,captured_at,bid,ask,bid_qty,ask_qty,last'.split(',');

function render(input, oid) {
  writeFileSync(specPath, JSON.stringify(input));
  return execFileSync(process.env.P7A_PYTHON ?? 'python', ['-B', '-c', fixtureApi, renderer, specPath, String(oid)], { encoding: 'utf8' });
}

function verify(raw, status, oid) {
  writeFileSync(readbackPath, raw);
  return execFileSync(process.env.P7A_PYTHON ?? 'python', [
    '-B', '-c', fixtureApi, renderer, specPath, String(oid), readbackPath, String(status),
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

async function result(sql) {
  const outputs = await db.exec(sql);
  return outputs.find(({ fields }) => fields.some(({ name }) => name === 'route_ok')).rows;
}

function csvCell(value) {
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 't' : 'f';
  const text = value instanceof Date ? value.toISOString() : String(value);
  return /[",\r\n]/.test(text) ? '"' + text.replaceAll('"', '""') + '"' : text;
}

function transcript(rows) {
  return ['BEGIN', 'SET', 'SET', fields.join(','),
    ...rows.map(row => fields.map(field => csvCell(row[field])).join(',')), 'COMMIT', ''].join('\n');
}

try {
  await db.exec(`SET TIME ZONE 'UTC';
    CREATE TABLE crypto_perp_ticker_snap (
      symbol text, exchange text, captured_at timestamptz, bid numeric, ask numeric,
      bid_qty numeric, ask_qty numeric, last numeric
    ) PARTITION BY RANGE (captured_at);
    CREATE TABLE crypto_perp_ticker_snap_2026_11_17 PARTITION OF crypto_perp_ticker_snap
      FOR VALUES FROM ('2026-11-17 00:00:00+00') TO ('2026-11-18 00:00:00+00');
    INSERT INTO crypto_perp_ticker_snap (symbol, exchange, captured_at, bid) VALUES
      ('PF_ETHUSD', 'kraken-futures', '2026-11-17 14:27:59.999999Z', 1),
      ('PF_ETHUSD', 'kraken-futures', '2026-11-17 14:28:00.000000Z', 2),
      ('PF_ETHUSD', 'kraken-futures', '2026-11-17 14:28:00.000001Z', 3),
      ('PF_ETHUSD', 'kraken-futures', '2026-11-17 17:35:00.000000Z', 4),
      ('PF_ETHUSD', 'kraken-futures', '2026-11-17 17:35:00.000001Z', 5),
      ('PF_ETHUSD', 'other', '2026-11-17 15:00:00Z', 6),
      ('PF_SOLUSD', 'kraken-futures', '2026-11-17 15:00:00Z', 7);`);

  const { rows: identities } = await db.query(`SELECT 'crypto_perp_ticker_snap_2026_11_17'::regclass::oid AS oid`);
  const [{ oid }] = identities;
  const sql = render(spec, oid);
  let rows = await result(sql);
  const witnesses = rows.filter(row => row.windows === 2 && row.route_ok === true);
  assert.equal(witnesses.length, 1);
  assert.deepEqual(JSON.parse(witnesses[0].window_results).map(item => item[4]), [3, 0]);
  assert.deepEqual(rows.filter(row => row.symbol !== null).map(row => Number(row.bid)).sort(), [2, 3, 4]);

  const raw = transcript(rows);
  assert.deepEqual(JSON.parse(verify(raw, 0, oid)), [
    { symbol: 'PF_ETHUSD', date: '2026-11-17', rows: 3 },
    { symbol: 'PF_XBTUSD', date: '2026-11-17', rows: 0 },
  ]);
  const quote = rows.find(row => Number(row.bid) === 4);
  assert.throws(() => verify(raw, 1, oid), /failed before a usable readback/);
  assert.throws(() => verify(raw.replace('COMMIT\n', ''), 0, oid), /incomplete hot transaction envelope/);
  assert.throws(() => verify(raw.replace('t,2', 'f,2'), 0, oid), /refused the pinned route/);
  assert.throws(() => verify(transcript([...rows.filter(row => row !== quote),
    { ...quote, captured_at: '2026-11-17T17:35:00.000001Z' }]), 0, oid), /outside the pinned/);
  assert.throws(() => verify(raw, 0, oid + 1), /invalid hot route witness/);
  assert.throws(() => verify(transcript(rows.filter(row => row !== quote)), 0, oid), /differ from the database count/);
  assert.throws(() => verify(transcript([...rows, quote]), 0, oid), /differ from the database count/);

  for (const alternate of [
    sql.replace("'PF_ETHUSD'", "'PF_UNKNOWN'"),
    sql.replace('14:28:00+00:00', '16:00:00+00:00').replace('17:35:00+00:00', '17:30:00+00:00'),
    sql.replace("'kraken-futures'", "'wrong-venue'"),
  ]) {
    const changed = await result(alternate);
    const witness = changed.find(row => row.windows === 2);
    assert.equal(witness.route_ok, true);
    assert.equal(String(witness.leaf_oid), String(oid));
    assert.deepEqual(JSON.parse(witness.window_results).map(item => item[4]), [0, 0]);
    assert.notDeepEqual(JSON.parse(witness.window_results), JSON.parse(witnesses[0].window_results));
    assert.throws(() => verify(transcript(changed), 0, oid), /hot window identity differs/);
  }

  const empty = render({ ...spec, windows: [{ ...spec.windows[0], symbol: "O'HARE" }] }, oid);
  rows = await result(empty);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].route_ok, true);
  assert.deepEqual(JSON.parse(verify(transcript(rows), 0, oid)), [{ symbol: "O'HARE", date: '2026-11-17', rows: 0 }]);

  const wrongBound = render({ ...spec, partition_bound: spec.partition_bound.replace('00:00:00+00', '01:00:00+00') }, oid);
  rows = await result(wrongBound);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].route_ok, false);

  await assert.rejects(db.exec(sql.replace('COMMIT;', "INSERT INTO crypto_perp_ticker_snap (captured_at) VALUES ('2026-11-17 15:00:00Z');\nCOMMIT;")), /read-only/);
  await db.exec('ROLLBACK; ALTER TABLE crypto_perp_ticker_snap DETACH PARTITION crypto_perp_ticker_snap_2026_11_17;');
  rows = await result(sql);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].route_ok, false);

  await db.exec(`DROP TABLE crypto_perp_ticker_snap_2026_11_17;
    CREATE TABLE crypto_perp_ticker_snap_2026_11_17 PARTITION OF crypto_perp_ticker_snap
      FOR VALUES FROM ('2026-11-17 00:00:00+00') TO ('2026-11-18 00:00:00+00');`);
  rows = await result(sql);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].route_ok, false);

  console.log('PASS: 3 exact quote controls, 4 excluded rows, 2 genuine empty windows, 3 altered scope transcripts and 7 invalid or incomplete readbacks refused. Changed bound, detached or replaced leaf and attempted write refused.');
} finally {
  await db.close();
  rmSync(readbackPath, { force: true });
  rmSync(specPath, { force: true });
  rmdirSync(fixture);
}
