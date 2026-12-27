import { afterAll, beforeAll, beforeEach, afterEach, describe, expect, it } from 'vitest';
import pg from 'pg';
import {
  CLOSED_TRADES_HOT_RETENTION_WHERE,
  DATA_LIFECYCLE_SCOPE_SQL,
  parseLifecycleNumber,
} from '../../services/data-archive/hot-horizon.js';

// B-BALANCE-CORRECTNESS-PROOF OBJ-5 (Langston P7 ruling 1586588088765784127, condition C-3) — on real PostgreSQL, the
// money-held reader's WHERE (`CLOSED_TRADES_HOT_RETENTION_WHERE`, the exact text `readClosedTradesHotRetentionDays` runs)
// against the B75 sweep's map read (`SELECT constant_name, value ... WHERE DATA_LIFECYCLE_SCOPE_SQL`, the text its
// `loadConfig` runs). Four fixtures:
//   1. '*' only                 → both read the same value.
//   2. '*' + a narrow row       → STILL the same value (the discriminating case: an any-scope read would see two rows).
//   3. narrow only              → the reader's WHERE returns no row (the unit suite proves no row ⇒ refusal); the sweep's
//                                 map has no key either, so it deletes nothing.
//   4. '*' seeded as a string   → the row is returned but is no horizon to either reader (parseLifecycleNumber ⇒ null).
// Every case runs inside one transaction rolled back at the end, each under its own savepoint. Without a database this
// suite skips locally; an unreachable CI database is a hard failure.
// POSITIVE CONTROL in case 2: an any-scope read of the same key returns BOTH rows, so the fixture really holds a narrow row.

const url = process.env.DATABASE_URL ?? '';
async function reachable(): Promise<boolean> {
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 2000 });
  try { await client.connect(); await client.end(); return true; } catch { return false; }
}
const DB = await reachable();
if (process.env.CI && !DB) {
  throw new Error('B-BALANCE-CORRECTNESS-PROOF integration: the CI database at DATABASE_URL is unreachable');
}

const KEY = 'closed_trades.hot_retention_days';

describe.skipIf(!DB)('B-BALANCE-CORRECTNESS-PROOF OBJ-5 — the money-held retention read on real PostgreSQL', () => {
  const client = new pg.Client({ connectionString: url });

  const put = async (value: string, assetClass = '*') => client.query(
    `INSERT INTO module_constants (module_name, exchange, asset_class, strategy, regime, constant_name, value, updated_by)
     VALUES ('data_lifecycle', '*', $1, '*', '*', $2, $3::jsonb, 'b-balance-correctness-proof-test')`,
    [assetClass, KEY, value],
  );
  const reader = async () => (await client.query(`SELECT value FROM module_constants WHERE ${CLOSED_TRADES_HOT_RETENTION_WHERE} LIMIT 2`)).rows;
  const sweepMap = async () => {
    const { rows } = await client.query(`SELECT constant_name, value FROM module_constants WHERE ${DATA_LIFECYCLE_SCOPE_SQL}`);
    const m = new Map<string, unknown>();
    for (const r of rows) m.set(r.constant_name, r.value);
    return m;
  };

  beforeAll(async () => { await client.connect(); await client.query('BEGIN'); });
  afterAll(async () => { await client.query('ROLLBACK'); await client.end(); });
  beforeEach(async () => {
    await client.query('SAVEPOINT obj5');
    await client.query(`DELETE FROM module_constants WHERE module_name = 'data_lifecycle' AND constant_name = $1`, [KEY]);
  });
  afterEach(async () => { await client.query('ROLLBACK TO SAVEPOINT obj5'); });

  it("1. '*' only: the reader and the sweep's map read the same value", async () => {
    await put('365');
    const rows = await reader();
    expect(rows).toHaveLength(1);
    expect(parseLifecycleNumber(rows[0].value)).toBe(365);
    expect(parseLifecycleNumber((await sweepMap()).get(KEY))).toBe(365);
  });

  it("2. '*' + a narrow row: still the same value as the sweep's map (the narrow row is not read)", async () => {
    await put('365');
    await put('7', 'crypto_spot');
    const anyScope = await client.query(`SELECT value FROM module_constants WHERE module_name = 'data_lifecycle' AND constant_name = $1`, [KEY]);
    expect(anyScope.rows).toHaveLength(2); // positive control: the narrow row is really there
    const rows = await reader();
    expect(rows).toHaveLength(1);
    expect(parseLifecycleNumber(rows[0].value)).toBe(365);
    expect(parseLifecycleNumber((await sweepMap()).get(KEY))).toBe(parseLifecycleNumber(rows[0].value));
  });

  it('3. narrow only: the reader finds no row (⇒ refusal) and the sweep has no key (⇒ deletes nothing)', async () => {
    await put('7', 'crypto_spot');
    expect(await reader()).toHaveLength(0);
    expect((await sweepMap()).has(KEY)).toBe(false);
  });

  it("4. '*' seeded as a string: returned, but no horizon to either reader", async () => {
    await put('"365"');
    const rows = await reader();
    expect(rows).toHaveLength(1);
    expect(rows[0].value).toBe('365');
    expect(parseLifecycleNumber(rows[0].value)).toBeNull();
    expect(parseLifecycleNumber((await sweepMap()).get(KEY))).toBeNull();
  });
});
