// B-SYMBOL-CLASS-IDENTITY (row 19, #1024) Step 3 P15 — OBJ-6 on a real Postgres: the open-position key carries the class.
//
// The unit file (server/tests/unit/b-symbol-class-identity-p15-open-key.test.ts) pins the catch logic on a mock db,
// which cannot enforce a constraint and cannot show what the pg error object really carries. This file runs the same
// storage method against the CI test database, which `npm run db:migrate` builds from the MANIFEST — so it also
// proves the P15 migration applied and left exactly one uniqueness rule.
//   D-1  the migrated table holds exactly one non-primary unique rule: unique_symbol_class_mode (symbol, asset_class, mode).
//   D-2  a coin and an xStock on ONE ticker both open in ONE mode (before P15 the second was refused).
//   D-3  a second open of the SAME class is refused by the database, and the loser is handed its own class's winner —
//        never the other class's position — with created=false. This is the real error object, so it also proves
//        pg names the rule on `error.constraint` the way the catch expects.
//   D-4  the same instrument may still be open once per mode (paper and live are separate slots).
//   D-5  the RTB duplicate gate (storage.hasActivePair, P17) sees only the same instrument in the same mode:
//        a held coin does not block the xStock on its ticker, and a live position does not block paper.
// Skips locally without the isolated test database; in CI it must run (the first test fails if it cannot).
import { randomUUID } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activeOpenPositions } from '@shared/schema';
import { db } from '../../db.js';
import { storage } from '../../storage.js';

const testDb = /^postgres(ql)?:\/\/[^@]*@(localhost|127\.0\.0\.1|postgres)(:\d+)?\/test(\?|$)/.test(process.env.DATABASE_URL ?? '');
let testDbReachable = false;
const made: string[] = [];

const ticker = () => `SC${randomUUID().slice(0, 8).toUpperCase()}/USD`;
const open = (symbol: string, assetClass: 'crypto_spot' | 'xstock_spot', avgPrice: string) =>
  ({ symbol, assetClass, strategyName: 'strong_bull_trend', side: 'buy', quantity: '1', avgPrice }) as never;
const track = <T extends { position: { id: string } }>(r: T) => { made.push(r.position.id); return r; };

describe('B-SYMBOL-CLASS-IDENTITY P15 open-position key on Postgres', () => {
  beforeAll(async () => {
    if (!testDb) return;
    try {
      await db.execute(sql`select 1`);
      testDbReachable = true;
    } catch (error) {
      if (process.env.CI) throw error;
    }
  });

  afterEach(async () => {
    for (const id of made.splice(0)) await db.delete(activeOpenPositions).where(eq(activeOpenPositions.id, id));
    vi.restoreAllMocks();
  });

  it('uses only the isolated test database in CI', () => {
    if (process.env.CI) expect(testDb && testDbReachable).toBe(true);
  });

  it('D-1 the migrated table holds exactly one non-primary unique rule, on (symbol, asset_class, mode)', async (ctx) => {
    if (!testDbReachable) ctx.skip();
    const rows = await db.execute(sql`
      select c.conname::text as name, pg_get_constraintdef(c.oid) as def
        from pg_constraint c
       where c.conrelid = 'public.active_open_positions'::regclass and c.contype = 'u'
       order by c.conname`);
    const list = (rows as unknown as { rows?: unknown[] }).rows ?? (rows as unknown as unknown[]);
    expect(list).toEqual([{ name: 'unique_symbol_class_mode', def: 'UNIQUE (symbol, asset_class, mode)' }]);
  });

  it('D-2 a coin and an xStock on one ticker both open in one mode', async (ctx) => {
    if (!testDbReachable) ctx.skip();
    const symbol = ticker();
    const coin = track(await storage.createActiveOpenPosition('paper', open(symbol, 'crypto_spot', '30'), { carry: { epoch: 1 } }));
    const xstock = track(await storage.createActiveOpenPosition('paper', open(symbol, 'xstock_spot', '200'), { carry: { epoch: 1 } }));
    expect(coin.created).toBe(true);
    expect(xstock.created).toBe(true);
    expect(coin.position.id).not.toBe(xstock.position.id);
    expect([coin.position.assetClass, xstock.position.assetClass]).toEqual(['crypto_spot', 'xstock_spot']);
  });

  it('D-3 a second same-class open is refused and is handed its own class\'s winner', async (ctx) => {
    if (!testDbReachable) ctx.skip();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const symbol = ticker();
    const coin = track(await storage.createActiveOpenPosition('paper', open(symbol, 'crypto_spot', '30'), { carry: { epoch: 1 } }));
    const xstock = track(await storage.createActiveOpenPosition('paper', open(symbol, 'xstock_spot', '200'), { carry: { epoch: 1 } }));

    const coinAgain = await storage.createActiveOpenPosition('paper', open(symbol, 'crypto_spot', '31'), { carry: { epoch: 1 } });
    expect(coinAgain.created).toBe(false);
    expect(coinAgain.position.id).toBe(coin.position.id);
    expect(coinAgain.position.assetClass).toBe('crypto_spot');

    const xstockAgain = await storage.createActiveOpenPosition('paper', open(symbol, 'xstock_spot', '201'), { carry: { epoch: 1 } });
    expect(xstockAgain.created).toBe(false);
    expect(xstockAgain.position.id).toBe(xstock.position.id);
    expect(xstockAgain.position.assetClass).toBe('xstock_spot');

    const held = await db.select().from(activeOpenPositions).where(eq(activeOpenPositions.symbol, symbol));
    expect(held).toHaveLength(2);

    // The raw error the catch reads: a direct insert of a same-class duplicate must surface pg's 23505 with the rule
    // named on `error.constraint`. Without this, the catch's message-text fallback would let D-3 pass even if the
    // driver stopped passing `constraint` through (Langston G1, D-3).
    let raw: { code?: string; constraint?: string } | undefined;
    try {
      const [stray] = await db.insert(activeOpenPositions)
        .values({ ...(open(symbol, 'crypto_spot', '32') as object), mode: 'paper' } as never).returning();
      if (stray) made.push(stray.id);
    } catch (error) {
      raw = error as { code?: string; constraint?: string };
    }
    expect(raw?.code).toBe('23505');
    expect(raw?.constraint).toBe('unique_symbol_class_mode');
  });

  it('D-4 the same instrument still holds one slot per mode', async (ctx) => {
    if (!testDbReachable) ctx.skip();
    const symbol = ticker();
    const paper = track(await storage.createActiveOpenPosition('paper', open(symbol, 'crypto_spot', '30'), { carry: { epoch: 1 } }));
    const live = track(await storage.createActiveOpenPosition('live', open(symbol, 'crypto_spot', '30'), { carry: { epoch: 1 } }));
    expect(paper.created).toBe(true);
    expect(live.created).toBe(true);
    expect(live.position.mode).toBe('live');
  });

  it('D-5 the duplicate gate matches symbol, class and mode', async (ctx) => {
    if (!testDbReachable) ctx.skip();
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const symbol = ticker();
    expect(await storage.hasActivePair(symbol, 'crypto_spot', 'paper')).toBe(false);
    track(await storage.createActiveOpenPosition('paper', open(symbol, 'crypto_spot', '30'), { carry: { epoch: 1 } }));
    expect(await storage.hasActivePair(symbol, 'crypto_spot', 'paper')).toBe(true);
    expect(await storage.hasActivePair(symbol, 'xstock_spot', 'paper')).toBe(false);
    const other = ticker();
    track(await storage.createActiveOpenPosition('live', open(other, 'xstock_spot', '200'), { carry: { epoch: 1 } }));
    expect(await storage.hasActivePair(other, 'xstock_spot', 'paper')).toBe(false);
  });
});
