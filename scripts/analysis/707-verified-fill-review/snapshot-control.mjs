import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const modulePath = process.argv[2];
if (!modulePath) {
  throw new Error('Pass the extracted PGlite 0.3.15 dist/index.js path.');
}
const { PGlite } = await import(pathToFileURL(resolve(modulePath)).href);
const folder = fileURLToPath(new URL('.', import.meta.url));
const python = process.platform === 'win32' ? 'py' : 'python3';
const bounds = ['2000-01-01T12:00:00Z', '2000-01-01T13:00:00Z'];

function runReader(source, input = '') {
  return execFileSync(python, ['-B', '-c', source, ...bounds], {
    cwd: folder, input, encoding: 'utf8',
  });
}

const rendered = runReader(`
import sys
from reader import render_snapshot_sql

sys.stdout.write(render_snapshot_sql(*sys.argv[1:]))
`);

function grade(payload) {
  const evidence = runReader(`
import json
import sys
from reader import membership_receipt, read_cohort, write_fixture_stream

bounds = tuple(sys.argv[1:])
payload = json.load(sys.stdin)
identity = ("a" * 40, "synthetic-boot", 1, 0)
before = (*identity, payload["statement_started_at"])
after = (*identity, payload["materialized_by"])
snapshot = read_cohort(write_fixture_stream(payload), 0, "post", bounds, bounds[0], before, after)
receipt = membership_receipt(snapshot)
print(json.dumps({
    "population": receipt["population"],
    "links": {trade_id: [row["id"] for row in links] for trade_id, links in snapshot["links"].items()},
    "dispositions": {trade_id: row["disposition"] for trade_id, row in receipt["trades"].items()},
}, sort_keys=True))
`, JSON.stringify(payload));
  return JSON.parse(evidence);
}

function assertMembership(receipt) {
  assert.equal(receipt.population, 2);
  assert.deepEqual(receipt.links, {
    conflict: ['conflict-matching', 'conflict-wrong-mode'],
    positive: ['positive-matching'],
  }, 'the production-shaped query must retain both exact-ID links for the conflict fixture');
  assert.deepEqual(receipt.dispositions, {
    conflict: 'ambiguous_link',
    positive: 'filled_open',
  });
}

const db = new PGlite();
try {
  await db.exec(`
    CREATE TEMP TABLE closed_trades (
      id text, mode text, asset_class text, strategy_name text, symbol text,
      opened_at timestamptz, closed_at timestamptz, close_reason text,
      chosen_entry_mode text, actual_entry_price numeric, stop_loss numeric, original_stop_price numeric
    );
    CREATE TEMP TABLE active_open_positions (
      id text, metadata jsonb, mode text, asset_class text, strategy_name text,
      symbol text, state text, avg_price numeric
    );
    INSERT INTO closed_trades VALUES
      ('positive', 'paper', 'xstock_spot', 'strong_bull_trend', 'MATCH/USD',
       '2000-01-01T12:15:00Z', NULL, NULL, 'maker', NULL, 98, 98),
      ('conflict', 'paper', 'xstock_spot', 'strong_bull_trend', 'PAIR/USD',
       '2000-01-01T12:16:00Z', NULL, NULL, 'maker', NULL, 98, 98);
    INSERT INTO active_open_positions VALUES
      ('positive-matching', '{"tradeId":"positive"}', 'paper', 'xstock_spot', 'strong_bull_trend', 'MATCH/USD', 'open', 100),
      ('conflict-matching', '{"tradeId":"conflict"}', 'paper', 'xstock_spot', 'strong_bull_trend', 'PAIR/USD', 'open', 100),
      ('conflict-wrong-mode', '{"tradeId":"conflict"}', 'live', 'xstock_spot', 'strong_bull_trend', 'PAIR/USD', 'open', 100),
      ('unrelated', '{"tradeId":"other"}', 'paper', 'xstock_spot', 'strong_bull_trend', 'PAIR/USD', 'open', 100);
  `);

  const results = await db.exec(rendered);
  const rows = results.flatMap(result => result.rows);
  assert.equal(rows.length, 1);
  const baseline = grade(rows[0].evidence);
  assertMembership(baseline);

  const join = "JOIN trades t ON t.id = p.metadata->>'tradeId'";
  const filtered = rendered.replace(join, join + ' AND t.mode = p.mode');
  assert.notEqual(filtered, rendered, 'fixture changed the exact rendered join');
  const filteredResults = await db.exec(filtered);
  const filteredRows = filteredResults.flatMap(result => result.rows);
  assert.equal(filteredRows.length, 1);
  const rejected = grade(filteredRows[0].evidence);
  assert.throws(() => assertMembership(rejected), /must retain both exact-ID links/);
  assert.deepEqual(rejected.links.conflict, ['conflict-matching']);
  assert.deepEqual(rejected.dispositions, { conflict: 'filled_open', positive: 'filled_open' });

  console.log(JSON.stringify({
    engine: (await db.query('SELECT version()')).rows[0].version,
    baseline,
    filtered: rejected,
  }));
} finally {
  await db.close();
}
