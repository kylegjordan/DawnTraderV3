/**
 * B-VTS-REPLAY-GAPS (#1265), Step 4 round 2, Langston fold 2: the nightly drain's keyset cursor.
 *
 * drainPendingVtsRows (factor-replay-core.ts) is the 04:00 replay path. Its cursor must carry the
 * database's own text form of evaluated_at, which keeps microseconds. A JS Date keeps only
 * milliseconds, so a boundary row that shares its millisecond with the rows after it would be
 * read again in the next batch: rows decided twice, or a pass that never advances.
 *
 * The fake database below compares timestamps at microsecond precision, the way Postgres does.
 * A cursor passed as a Date (or any millisecond form) re-reads the rows after the boundary that
 * share its millisecond, so `selected` exceeds the row count and an id is written twice.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { PgDialect } from 'drizzle-orm/pg-core';

const dialect = new PgDialect();

interface FakeRow { id: number; cursor_at: string }
const state: { rows: FakeRow[]; selectCursors: Array<unknown[]>; updatedIds: number[] } = {
  rows: [], selectCursors: [], updatedIds: [],
};

// Microseconds since epoch from a Postgres timestamptz text ("2026-12-10 00:00:00.105499+00"),
// or from a Date / ISO string, which can carry milliseconds only.
function micros(v: unknown): number {
  if (v instanceof Date) return v.getTime() * 1000;
  const s = String(v);
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})(?:\.(\d+))?(Z|[+-]\d{2}(?::?\d{2})?)?$/.exec(s);
  if (!m) throw new Error(`fake db: unparseable timestamp ${s}`);
  const whole = Date.parse(`${m[1]}T${m[2]}Z`);
  const frac = (m[3] ?? '').padEnd(6, '0').slice(0, 6);
  return whole * 1000 + Number(frac);
}

vi.mock('../../db.js', () => ({
  db: {
    execute: async (q: unknown) => {
      const { sql: text, params } = dialect.sqlToQuery(q as never);
      if (text.includes('FROM regime_factor_alternates')) {
        const limit = Number(params[params.length - 1]);
        let rows = state.rows;
        if (params.length === 3) {
          state.selectCursors.push(params.slice(0, 2));
          const cAt = micros(params[0]);
          const cId = Number(params[1]);
          rows = rows.filter((r) => micros(r.cursor_at) > cAt || (micros(r.cursor_at) === cAt && r.id > cId));
        } else {
          state.selectCursors.push([]);
        }
        return {
          rows: rows.slice(0, limit).map((r) => ({
            id: r.id, asset_class: 'crypto_spot', pair_symbol: 'BTC/USD', strategy: 'breakout',
            evaluated_at: r.cursor_at.replace(' ', 'T').replace('+00', 'Z'), cursor_at: r.cursor_at, vts_trade_id: null,
          })),
        };
      }
      if (text.startsWith('\n        UPDATE regime_factor_alternates') || text.includes('UPDATE regime_factor_alternates')) {
        const id = Number(params[params.length - 1]);
        state.updatedIds.push(id);
        return { rows: [{ id }] };
      }
      // Trade identity and hot archive reads: no trades, so every row decides as unreplayable_no_trade.
      return { rows: [] };
    },
  },
}));

const { drainPendingVtsRows } = await import('../../services/factor-replay-core.js');

const NOW = Date.UTC(2026, 11, 13, 12, 0, 0);
const BATCH = 5000;
const N = 5003;

// Row i sits at 00:00:00.100500 + i µs. Rows 4999 and 5000 (index) are 105499 µs and 105500 µs:
// the same millisecond (105), either side of the batch boundary.
function seed(): FakeRow[] {
  return Array.from({ length: N }, (_, i) => {
    const us = 100_500 + i;
    return { id: i + 1, cursor_at: `2026-12-10 00:00:00.${String(us).padStart(6, '0')}+00` };
  });
}

describe('drainPendingVtsRows keyset cursor (F3, nightly path)', () => {
  let logsDir: string;
  beforeEach(async () => {
    state.rows = seed();
    state.selectCursors = [];
    state.updatedIds = [];
    logsDir = await fs.mkdtemp(path.join(os.tmpdir(), 'vts-drain-keyset-'));
  });

  it('the fixture puts the batch boundary inside one millisecond (control on the fixture itself)', () => {
    const a = micros(state.rows[BATCH - 1].cursor_at);
    const b = micros(state.rows[BATCH].cursor_at);
    expect(Math.floor(a / 1000)).toBe(Math.floor(b / 1000));
    expect(b).toBeGreaterThan(a);
  });

  it('a millisecond cursor would re-read rows (control on the fake: it can fail)', () => {
    const boundary = state.rows[BATCH - 1];
    const msCursor = new Date(Math.floor(micros(boundary.cursor_at) / 1000));
    const reread = state.rows.filter((r) => micros(r.cursor_at) > micros(msCursor) || (micros(r.cursor_at) === micros(msCursor) && r.id > boundary.id));
    expect(reread.length).toBeGreaterThan(N - BATCH);
  });

  it('carries the microsecond text verbatim: every row selected once, written once', async () => {
    const r = await drainPendingVtsRows({ nowMs: NOW, openTradeWaitDays: 10, dryRun: false, batchSize: BATCH, logsDir });
    expect(state.selectCursors[0]).toEqual([]);
    expect(state.selectCursors[1]).toEqual([state.rows[BATCH - 1].cursor_at, BATCH]);
    expect(r.selected).toBe(N);
    expect(r.written).toBe(N);
    expect(r.writeMissed).toBe(0);
    expect(new Set(state.updatedIds).size).toBe(N);
  });
});
