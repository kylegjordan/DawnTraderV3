import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import test from 'node:test';

// Synthetic inputs model separately verified settlement and event receipts.
// The fixture does not establish that any current source carries these fields.
const eventKeys = ['build', 'boot', 'effectiveMode', 'assetClass', 'writer', 'path',
  'tradeId', 'positionId', 'attemptId', 'eventId', 'eventRole', 'generator', 'frameId'];

function qualify(winner, receipt) {
  if (!receipt) return 'missing_receipt';
  if (receipt.role !== 'decision_frame') {
    return receipt.role === 'close_time_witness' ? 'comparison_only' : 'unproved_identity';
  }
  if (!winner || eventKeys.some((key) => winner[key] == null || receipt[key] == null)) {
    return 'unproved_identity';
  }
  if (eventKeys.some((key) => winner[key] !== receipt[key])) return 'identity_conflict';
  if (!winner.clockBasis || !winner.clockDomain
    || winner.clockBasis !== receipt.clockBasis || winner.clockDomain !== receipt.clockDomain) {
    return 'invalid_clock';
  }
  const { eventAtMs, maxAgeMs } = winner;
  const { frameAtMs } = receipt;
  if (![eventAtMs, maxAgeMs, frameAtMs].every(Number.isFinite) || maxAgeMs < 0) {
    return 'invalid_clock';
  }
  const ageMs = eventAtMs - frameAtMs;
  if (ageMs < 0) return 'future';
  if (ageMs > maxAgeMs) return 'stale';
  return 'qualified';
}

const winner = {
  build: 'fixture-build', boot: 'decision-boot', effectiveMode: 'paper', assetClass: 'xstock_spot',
  writer: 'guarded-close', path: 'ordinary-taker', tradeId: 'trade-1', positionId: 'position-1',
  attemptId: 'attempt-2', eventId: 'event-2', eventRole: 'exit_decision', generator: 4, frameId: 'frame-2',
  clockBasis: 'receive_monotonic', clockDomain: 'decision-boot', eventAtMs: 20000, maxAgeMs: 15000,
  reason: 'stop_loss', tecOperand: '30.40', requestedPrice: '30.40', bookedPrice: '30.38',
};
const frame = {
  ...winner, role: 'decision_frame', frameAtMs: 19900, bid: '30.40',
};
const attributionControls = [
  ['F01 same committed attempt', winner, frame, 'qualified'],
  ['F02 same trade/reason/prices and age, wrong attempt and frame', winner, {
    ...frame, attemptId: 'attempt-1', eventId: 'event-1', frameId: 'frame-1',
  }, 'identity_conflict'],
  ['F03 same event, wrong clock basis', winner, { ...frame, clockBasis: 'archive_wall' }, 'invalid_clock'],
  ['F04 same basis, wrong clock domain', winner, { ...frame, clockDomain: 'later-boot' }, 'invalid_clock'],
  ['F05 future age', winner, { ...frame, frameAtMs: 20001 }, 'future'],
  ['F06 stale age from the effective limit', winner, { ...frame, frameAtMs: 4999 }, 'stale'],
  ['F07 later ticker witness even with matching labels', winner, {
    ...frame, role: 'close_time_witness', frameAtMs: 20001,
  }, 'comparison_only'],
  ['F08 exact policy boundary', winner, { ...frame, frameAtMs: 5000 }, 'qualified'],
  ['F09 no independent winning event identity', { ...winner, attemptId: null }, frame, 'unproved_identity'],
  ['F10 missing evidence', winner, null, 'missing_receipt'],
  ['F11 same attempt, different connection generation', winner, { ...frame, generator: 5 }, 'identity_conflict'],
  ['F12 same attempt, different frame', winner, { ...frame, frameId: 'frame-3' }, 'identity_conflict'],
  ['F13 different attempt even with the same frame and event', winner, { ...frame, attemptId: 'attempt-1' }, 'identity_conflict'],
];

for (const [label, committed, evidence, expected] of attributionControls) {
  test(label, () => assert.equal(qualify(committed, evidence), expected));
}

// Point ROW112_PGLITE_MODULE at a local @electric-sql/pglite ESM entry.
// Every SQL control runs the same template against an in-memory PostgreSQL fixture.
const postgresModule = process.env.ROW112_PGLITE_MODULE;
test('Q01-Q08 bounded settlement extract in PostgreSQL', { skip: !postgresModule }, async () => {
  const { PGlite } = await import(pathToFileURL(postgresModule).href);
  const db = new PGlite();
  const sql = await readFile(new URL('./row112-o1-settlement-candidates.sql', import.meta.url), 'utf8');
  const run = async (start = '2026-01-02T14:30:00Z', end = '2026-01-02T15:30:00Z',
    cutoff = '2026-01-02T16:00:00Z') => {
    const expanded = sql.replace('__START_UTC__', start).replace('__END_UTC__', end).replace('__CUTOFF_UTC__', cutoff);
    const results = await db.exec(expanded);
    return results.flatMap(({ rows }) => rows).find((row) => row.restricted_extract)?.restricted_extract;
  };
  try {
    await db.exec(`
      CREATE TABLE public.closed_trades (
        id varchar PRIMARY KEY, closed_at timestamptz, asset_class text, mode text,
        trade_mode text, close_reason text, exit_fee_mode text, exit_rest_outcome text,
        exit_price numeric, exit_decision_price numeric, exit_price_producer text,
        exit_observed_at_ms double precision, exit_ticker_captured_at timestamptz, exit_ticker_age_basis text
      );
      CREATE INDEX closed_trades_closed_at_idx ON public.closed_trades (closed_at);
      INSERT INTO public.closed_trades (id, closed_at, asset_class, mode, trade_mode, close_reason) VALUES
        ('before', '2026-01-02 14:29:59.999999Z', 'crypto_spot', 'paper', 'TARGET', 'stop_loss'),
        ('b-start', '2026-01-02 14:30:00Z', 'crypto_spot', 'paper', 'TARGET', 'stop_loss'),
        ('a-start', '2026-01-02 14:30:00Z', 'xstock_spot', 'live', 'TRAILING_TAKE', 'trailing_stop_hit'),
        ('lifecycle', '2026-01-02 15:29:59.999999Z', 'xstock_spot', 'paper', 'TARGET', 'never_filled'),
        ('end', '2026-01-02 15:30:00Z', 'crypto_spot', 'paper', 'TARGET', 'stop_loss'),
        ('open', NULL, 'crypto_spot', 'paper', 'TARGET', NULL),
        ('other-class', '2026-01-02 15:00:00Z', 'other', 'paper', 'TARGET', 'stop_loss'),
        ('other-mode', '2026-01-02 15:00:00Z', 'crypto_spot', 'other', 'TARGET', 'stop_loss');
    `);
    const boundary = await run();
    assert.equal(boundary.status, 'candidate_extract', 'Q01 valid one-hour run');
    assert.equal(boundary.candidate_count, 3, 'Q01 class, mode and half-open boundary');
    assert.deepEqual(boundary.candidates.map((row) => row.trade_id), ['a-start', 'b-start', 'lifecycle']);
    assert.equal(boundary.candidates[2].close_reason, 'never_filled', 'Q02 retain lifecycle for reconciliation');
    const empty = await run('2026-01-02T11:00:00Z', '2026-01-02T12:00:00Z');
    assert.deepEqual([empty.status, empty.candidate_count, empty.candidates], ['candidate_extract', 0, []], 'Q03');
    for (const [start, end, cutoff] of [
      ['2026-01-02T14:30:00Z', '2026-01-02T15:31:00Z', '2026-01-02T16:00:00Z'],
      ['2026-01-02T14:30:00Z', '2026-01-02T15:30:00Z', '2026-01-02T15:29:59Z'],
      ['2026-01-02T14:30:00Z', '2026-01-02T15:30:00Z', '2999-01-02T16:00:00Z'],
      ['2026-01-02T14:30:00Z', '2026-01-02T15:30:00Z', 'infinity'],
    ]) {
      const rejected = await run(start, end, cutoff);
      assert.deepEqual([rejected.status, rejected.candidate_count, rejected.candidates], ['invalid_window', null, []], 'Q04');
    }
    await db.exec(`
      INSERT INTO public.closed_trades (id, closed_at, asset_class, mode, trade_mode)
      SELECT 'cap-' || n, '2026-01-02 15:00:00Z', 'crypto_spot', 'paper', 'TARGET'
      FROM generate_series(1, 497) AS n;
    `);
    const atCap = await run();
    assert.deepEqual([atCap.status, atCap.candidate_count, atCap.candidates.length], ['candidate_extract', 500, 500], 'Q05');
    await db.exec("INSERT INTO public.closed_trades VALUES ('overflow', '2026-01-02 15:00:00Z', 'xstock_spot', 'live')");
    const overflow = await run();
    assert.deepEqual([overflow.status, overflow.candidate_count, overflow.candidates], ['overflow', null, []], 'Q06');
    await assert.rejects(db.exec(sql), /invalid input syntax for type timestamp/, 'Q07 unrendered template fails closed');
    await db.exec('ROLLBACK');
    const header = sql.slice(0, sql.indexOf('WITH bounds'));
    await assert.rejects(db.exec(`${header}
      INSERT INTO public.closed_trades VALUES ('unexpected-write', '2026-01-02 15:00:00Z', 'xstock_spot', 'live');
    `), /cannot execute INSERT in a read-only transaction/, 'Q08 transaction rejects a write');
  } finally {
    await db.close();
  }
});
