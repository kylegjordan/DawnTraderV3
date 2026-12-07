// B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P15 — an open position's key carries its asset class (OBJ-5).
//
// A coin and an xStock can share a ticker (DASH/USD is Dash and DoorDash). Before P15 active_open_positions held ONE
// rule, unique_symbol_mode (symbol, mode): whichever class opened first took the ticker's only slot, and a lost race
// read its "winner" by (symbol, mode) — so it could be handed the OTHER class's position as its own.
// What this file pins:
//   K-1  a lost race on the class key returns the winner read by symbol AND class AND mode, deterministic order.
//   K-2  the class in that read is the INSERTED position's class (an xStock reads an xStock).
//   K-3  a 23505 on any other rule (the primary key) re-throws — it is not a lost race.
//   K-4  the retired rule's name is no longer a duplicate signal; the message fallback still recognises the new one.
//   K-5  the schema declares exactly one uniqueness rule, (symbol, asset_class, mode).
//   K-6  the migration: refuses unless the old rule is exactly unique_symbol_mode = UNIQUE (symbol, mode) on a NOT NULL
//        asset_class, swaps it in one bounded transaction, post-checks the new set; MANIFEST lists it, not its rollback.
//   K-7  the rollback refuses while a (symbol, mode) pair holds two classes, and removes its ledger row.
//   K-8  one name everywhere: schema, storage and migration agree on unique_symbol_class_mode.
//
// POSITIVE CONTROLS (mutation-proved while writing): dropping the class predicate from the winner read fails K-1/K-2;
// restoring the bare 'duplicate key' arm fails K-3; declaring the rule on (symbol, mode) fails K-5/K-8.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';

const cap = vi.hoisted(() => ({
  wheres: [] as unknown[],
  orders: [] as unknown[][],
  inserted: [] as Record<string, unknown>[],
  insertError: null as unknown,
  rows: [] as unknown[],
}));

vi.mock('../../db', () => {
  const thenable = (rows: () => unknown[]) => {
    const q: Record<string, unknown> = {};
    q.from = () => q;
    q.where = (c: unknown) => { cap.wheres.push(c); return q; };
    q.orderBy = (...o: unknown[]) => { cap.orders.push(o); return q; };
    q.limit = () => q;
    q.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(rows()).then(ok, bad);
    return q;
  };
  return {
    db: {
      select: () => thenable(() => cap.rows),
      insert: () => ({
        values: (v: Record<string, unknown>) => {
          cap.inserted.push(v);
          return { returning: () => (cap.insertError ? Promise.reject(cap.insertError) : Promise.resolve([{ id: 'pos-new', ...v }])) };
        },
      }),
      delete: () => ({ where: (c: unknown) => { cap.wheres.push(c); return Promise.resolve(); } }),
    },
    pool: {},
  };
});

import { storage } from '../../storage';

const dialect = new PgDialect();
const render = (c: unknown) => dialect.sqlToQuery(c as never);
const lastWhere = () => render(cap.wheres[cap.wheres.length - 1]);

beforeEach(() => {
  cap.wheres.length = 0; cap.orders.length = 0; cap.inserted.length = 0; cap.insertError = null; cap.rows = [];
  vi.spyOn(console, 'log').mockImplementation(() => {});
});

const SRC = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');
const KEY = 'unique_symbol_class_mode';
const pgDup = (constraint: string | undefined, message = `duplicate key value violates unique constraint "${constraint}"`) =>
  Object.assign(new Error(message), { code: '23505', ...(constraint ? { constraint } : {}) });
const COIN = { symbol: 'DASH/USD', assetClass: 'crypto_spot', strategyName: 'momentum', side: 'buy', quantity: '1', avgPrice: '30' } as never;
const XSTOCK = { symbol: 'DASH/USD', assetClass: 'xstock_spot', strategyName: 'momentum', side: 'buy', quantity: '1', avgPrice: '200' } as never;

describe('B-SYMBOL-CLASS-IDENTITY P15 — the open-position key carries the asset class', () => {
  it('K-1 a lost race on the class key returns the winner read by symbol, class and mode, in a fixed order', async () => {
    cap.insertError = pgDup(KEY);
    cap.rows = [{ id: 'pos-winner' }];
    const r = await storage.createActiveOpenPosition('paper', COIN, { carry: { epoch: 1 } });
    expect(r).toEqual({ position: { id: 'pos-winner' }, created: false });
    const q = lastWhere();
    expect(q.sql).toMatch(/"active_open_positions"\."symbol" = \$1/);
    expect(q.sql).toMatch(/"active_open_positions"\."asset_class" = \$2/);
    expect(q.sql).toMatch(/"active_open_positions"\."mode" = \$3/);
    expect(q.params).toEqual(['DASH/USD', 'crypto_spot', 'paper']);
    const order = cap.orders[cap.orders.length - 1].map((o) => render(o).sql);
    expect(order).toEqual(['"active_open_positions"."opened_at" asc', '"active_open_positions"."id" asc']);
  });

  it('K-2 the class in the winner read is the inserted position\'s own — an xStock race reads an xStock', async () => {
    cap.insertError = pgDup(KEY);
    cap.rows = [{ id: 'pos-x' }];
    await storage.createActiveOpenPosition('live', XSTOCK, { carry: { epoch: 1 } });
    expect(cap.inserted[0].assetClass).toBe('xstock_spot');
    expect(lastWhere().params).toEqual(['DASH/USD', 'xstock_spot', 'live']);
  });

  it('K-3 a 23505 on any other rule (the primary key) re-throws — it is not a lost race', async () => {
    const pkey = pgDup('paper_sim_open_positions_pkey');
    cap.insertError = pkey;
    cap.rows = [{ id: 'would-be-misreturned' }];
    await expect(storage.createActiveOpenPosition('paper', COIN, { carry: { epoch: 1 } })).rejects.toBe(pkey);
    expect(cap.wheres).toHaveLength(0);           // no winner read was even attempted
  });

  it('K-4 the retired rule\'s name is no longer a duplicate; the message fallback still recognises the new one', async () => {
    const old = pgDup(undefined, 'duplicate key value violates unique constraint "unique_symbol_mode"');
    cap.insertError = old;
    await expect(storage.createActiveOpenPosition('paper', COIN, { carry: { epoch: 1 } })).rejects.toBe(old);

    cap.insertError = pgDup(undefined, `duplicate key value violates unique constraint "${KEY}"`);
    cap.rows = [{ id: 'pos-winner' }];
    expect(await storage.createActiveOpenPosition('paper', COIN, { carry: { epoch: 1 } })).toEqual({ position: { id: 'pos-winner' }, created: false });

    // A 23505 on the key with no surviving winner still re-throws (Langston B-PROMOTION-RACE-FIX refinement 2).
    const orphan = pgDup(KEY);
    cap.insertError = orphan; cap.rows = [];
    await expect(storage.createActiveOpenPosition('paper', COIN, { carry: { epoch: 1 } })).rejects.toBe(orphan);
  });

  it('K-5 the schema declares exactly ONE uniqueness rule: (symbol, asset_class, mode)', () => {
    const src = SRC('../shared/schema.ts');
    const start = src.indexOf('export const activeOpenPositions = pgTable("active_open_positions"');
    const end = src.indexOf('}));', start);
    expect(start).toBeGreaterThan(-1);
    const block = src.slice(start, end);
    expect(block).toContain('assetClass: text("asset_class").notNull(),');   // NOT NULL, no default: safe in a key
    expect(block.match(/\b(unique|uniqueIndex)\(/g) ?? []).toHaveLength(1);
    expect(block).toContain(`unique("${KEY}").on(table.symbol, table.assetClass, table.mode)`);
  });

  it('K-6 the migration guards the old set and the column, swaps in one bounded transaction, post-checks the new set', () => {
    const m = SRC('../drizzle/migrations/2026-12-02-b-symbol-class-identity-open-positions-key.sql');
    expect(m).toMatch(/BEGIN;\n\nSET LOCAL lock_timeout = '5s';[\s\S]*\$guard\$[\s\S]*\$check\$[\s\S]*COMMIT;\n?$/);
    expect(m).toContain("IF uniq IS DISTINCT FROM ARRAY['unique_symbol_mode']::text[] THEN");
    expect(m).toContain("IF def IS DISTINCT FROM 'UNIQUE (symbol, mode)' THEN");
    expect(m).toContain("a.attname = 'asset_class'");
    expect(m).toContain('IF class_not_null IS DISTINCT FROM true THEN');
    expect(m).toContain('ALTER TABLE active_open_positions DROP CONSTRAINT unique_symbol_mode;');   // no IF EXISTS
    expect(m).toContain(`ALTER TABLE active_open_positions ADD CONSTRAINT ${KEY} UNIQUE (symbol, asset_class, mode);`);
    expect(m).toContain(`IF uniq IS DISTINCT FROM ARRAY['${KEY}']::text[] THEN`);
    expect(m).toContain("IF def IS DISTINCT FROM 'UNIQUE (symbol, asset_class, mode)' THEN");
    expect(m).not.toMatch(/\b(UPDATE|DELETE|INSERT)\b/);   // no data changes: the new rule is strictly weaker

    const lines = SRC('../drizzle/migrations/MANIFEST.txt').split('\n').map((l) => l.trim());
    const at = lines.indexOf('2026-12-02-b-symbol-class-identity-open-positions-key.sql');
    expect(at).toBeGreaterThan(lines.indexOf('2026-11-05-b-close-writer-costs-open-positions-mode.sql'));
    expect(at).toBeGreaterThan(lines.indexOf('2026-11-13-b-close-writer-costs-drop-defaults.sql'));
    expect(lines).not.toContain('2026-12-02-b-symbol-class-identity-open-positions-key-rollback.sql');
  });

  it('K-7 the rollback refuses while a (symbol, mode) pair holds two classes, and removes its ledger row', () => {
    const rb = SRC('../drizzle/migrations/2026-12-02-b-symbol-class-identity-open-positions-key-rollback.sql');
    expect(rb).toMatch(/GROUP BY symbol, mode HAVING count\(\*\) > 1/);
    expect(rb).toContain('IF pairs IS NOT NULL THEN');
    expect(rb).toContain(`ALTER TABLE active_open_positions DROP CONSTRAINT ${KEY};`);
    expect(rb).toContain('ALTER TABLE active_open_positions ADD CONSTRAINT unique_symbol_mode UNIQUE (symbol, mode);');
    expect(rb).toContain("DELETE FROM _migrations WHERE name = '2026-12-02-b-symbol-class-identity-open-positions-key.sql';");
    expect(rb).not.toMatch(/DELETE FROM active_open_positions/);   // never deletes a position
  });

  it('K-8 one name everywhere: schema, storage and migration agree', () => {
    const storageSrc = SRC('storage.ts');
    const at = storageSrc.indexOf('async createActiveOpenPosition(');
    const body = storageSrc.slice(at, storageSrc.indexOf('async updateActiveOpenPosition(', at));
    expect(body).toContain(`error?.constraint === '${KEY}'`);
    expect(body).not.toContain("includes('duplicate key')");
    expect(body).not.toContain("includes('unique_symbol_mode')");
    expect(SRC('../shared/schema.ts')).not.toContain('unique("unique_symbol_mode")');
  });
});
