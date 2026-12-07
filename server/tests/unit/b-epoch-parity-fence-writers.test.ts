/**
 * B-EPOCH-PARITY-FENCE P6.6 + P6.9 — the writers own the calibration-epoch stamp.
 *
 * P6.6  createClosedTrade resolves the stamp itself, BEFORE any insert. A cold cache throws out of the call and no row
 *       is written: a trade is never booked with a guessed or default epoch.
 * P6.9  the stamp is write-once. The updaters' types cannot name it; a cast that smuggles it in is dropped at runtime by
 *       `stripCalibrationEpoch`. Proved two ways:
 *         - behaviour: the REAL updaters run against a recording stand-in for the database; the captured `.set(...)`
 *           payload must not carry calibrationEpoch;
 *         - source fence: DERIVED from storage.ts — every closed_trades / active_open_positions `.set(` that spreads a
 *           caller variable spreads it through stripCalibrationEpoch (or a variable already destructured from it), and
 *           no `.set(` names the column. The VTS table's UPDATEs never name calibration_epoch.
 * Reach, stated: the source fence reads storage.ts and vts-trade-persistence.ts only — the census found no other
 * writer of these three tables' stamp. A hand UPDATE run against the database is invisible to every test here.
 * Compile-time leg (recorded at Step 3, not re-run by vitest): `storage.updateClosedTrade('paper', id, { calibrationEpoch: 2 })`
 * fails tsc with TS2353 (object literal may only specify known properties).
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const cap = vi.hoisted(() => ({
  inserted: [] as Record<string, unknown>[],
  sets: [] as Record<string, unknown>[],
}));

vi.mock('../../db', () => {
  const thenable = (rows: () => unknown[]) => {
    const q: Record<string, unknown> = {};
    q.from = () => q; q.where = () => q; q.orderBy = () => q; q.limit = () => q; q.for = () => q;
    q.then = (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(rows()).then(ok, bad);
    return q;
  };
  return {
    db: {
      select: () => thenable(() => []),
      insert: () => ({
        values: (v: Record<string, unknown>) => {
          cap.inserted.push(v);
          return { returning: () => Promise.resolve([{ id: 'row-new', ...v }]) };
        },
      }),
      update: () => ({
        set: (s: Record<string, unknown>) => {
          cap.sets.push(s);
          return { where: () => ({ returning: () => Promise.resolve([{ id: 'row-1', ...s }]) }) };
        },
      }),
      delete: () => ({ where: () => Promise.resolve() }),
    },
    pool: {},
  };
});

import { storage, stripCalibrationEpoch } from '../../storage';
import { clearModuleConstantsCache } from '../../services/module-constants-service.js';
import { seedCalibrationEpochForTests } from '../helpers/calibration-epoch-fixture.js';

const SRC = (p: string) => readFileSync(resolve(__dirname, '../..', p), 'utf8').replace(/\r\n/g, '\n');

const TRADE = {
  symbol: 'AAPL/USD', assetClass: 'xstock_spot', strategyName: 'momentum', side: 'buy',
  entryPrice: '100', quantity: '1', openedAt: new Date('2026-12-01T00:00:00Z'),
} as never;

beforeEach(() => {
  cap.inserted.length = 0; cap.sets.length = 0;
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => { clearModuleConstantsCache(); vi.restoreAllMocks(); });

describe('B-EPOCH-PARITY-FENCE P6.6 — no setting, no booking', () => {
  it('control: a warm cache stamps the insert with the resolved epoch for the trade\'s own mode and class', async () => {
    seedCalibrationEpochForTests({ paper_sim: 4, live: 9 });
    await storage.createClosedTrade('paper', TRADE);
    expect(cap.inserted).toHaveLength(1);
    expect(cap.inserted[0].calibrationEpoch).toBe(4);
    await storage.createClosedTrade('live', TRADE);
    expect(cap.inserted[1].calibrationEpoch).toBe(9);
  });

  it('★ a cold cache throws out of createClosedTrade and NOTHING is inserted', async () => {
    clearModuleConstantsCache();
    await expect(storage.createClosedTrade('paper', TRADE)).rejects.toThrow(/not warm/);
    expect(cap.inserted).toHaveLength(0);
  });

  it('a caller-supplied calibrationEpoch is overridden by the resolved one', async () => {
    seedCalibrationEpochForTests({ paper_sim: 3 });
    await storage.createClosedTrade('paper', { ...(TRADE as object), calibrationEpoch: 77 } as never);
    expect(cap.inserted[0].calibrationEpoch).toBe(3);
  });
});

describe('B-EPOCH-PARITY-FENCE P6.9 — the stamp is write-once (behaviour)', () => {
  it('stripCalibrationEpoch drops the field, keeps the rest, and leaves a clean payload untouched', () => {
    expect(stripCalibrationEpoch({ calibrationEpoch: 5, netPnl: '1' } as Record<string, unknown>)).toEqual({ netPnl: '1' });
    const clean = { netPnl: '1' };
    expect(stripCalibrationEpoch(clean)).toBe(clean);
  });

  it('★ updateClosedTrade never sends a smuggled calibrationEpoch', async () => {
    await storage.updateClosedTrade('paper', 'row-1', { calibrationEpoch: 99, netPnl: '2' } as never);
    expect(cap.sets).toHaveLength(1);
    expect(cap.sets[0]).not.toHaveProperty('calibrationEpoch');
    expect(cap.sets[0]).toHaveProperty('netPnl', '2');
  });

  it('★ updateActiveOpenPosition never sends a smuggled calibrationEpoch', async () => {
    await storage.updateActiveOpenPosition('paper', 'row-1', { calibrationEpoch: 99, quantity: '3' } as never);
    expect(cap.sets).toHaveLength(1);
    expect(cap.sets[0]).not.toHaveProperty('calibrationEpoch');
    expect(cap.sets[0]).toHaveProperty('quantity', '3');
  });

  it('createActiveOpenPosition writes the CARRIED stamp, not a caller field', async () => {
    const OPEN = { symbol: 'BTC/USD', assetClass: 'crypto_spot', strategyName: 'm', side: 'buy', quantity: '1', avgPrice: '1', calibrationEpoch: 42 } as never;
    await storage.createActiveOpenPosition('paper', OPEN, { carry: { epoch: 6 } });
    expect(cap.inserted[0].calibrationEpoch).toBe(6);
  });
});

describe('B-EPOCH-PARITY-FENCE P6.9 — source fence over every update of a stamped table', () => {
  const storageSrc = SRC('storage.ts');
  // every `.set(` on closed_trades / active_open_positions, with its argument up to the matching close
  const setCalls = (() => {
    const out: Array<{ table: string; arg: string; at: number }> = [];
    const re = /update\((closedTradesTable|activeOpenPositions)\)\s*\.set\(/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(storageSrc))) {
      let depth = 1, i = m.index + m[0].length;
      for (; i < storageSrc.length && depth > 0; i++) {
        if (storageSrc[i] === '(') depth++;
        else if (storageSrc[i] === ')') depth--;
      }
      out.push({ table: m[1], arg: storageSrc.slice(m.index + m[0].length, i - 1), at: m.index });
    }
    return out;
  })();

  it('positive control: the census finds the known updaters on both tables', () => {
    expect(setCalls.filter((c) => c.table === 'closedTradesTable').length).toBeGreaterThanOrEqual(6);
    expect(setCalls.filter((c) => c.table === 'activeOpenPositions').length).toBeGreaterThanOrEqual(2);
  });

  it('★ no .set( names calibrationEpoch or calibration_epoch', () => {
    expect(setCalls.filter((c) => /calibration_?[Ee]poch/.test(c.arg)).map((c) => c.arg)).toEqual([]);
  });

  it('★ every spread or bare variable passed to .set( goes through stripCalibrationEpoch or is already stripped', () => {
    // variables produced by destructuring a stripCalibrationEpoch(...) result count as stripped
    const stripped = new Set<string>();
    for (const d of storageSrc.matchAll(/const\s*\{[^}]*\.\.\.(\w+)\s*\}\s*=\s*stripCalibrationEpoch\(/g)) stripped.add(d[1]);
    expect(stripped.has('close'), 'positive control: closePaperXstockTrade\'s stripped rest is recognised').toBe(true);
    // a set built only from literal fields (e.g. `{ metadata: ... }`) carries no caller payload; the hazard is a
    // spread `...x` or a bare identifier `x` reaching .set(
    const offenders: string[] = [];
    let topLevelSpreads = 0;
    let conditionalSpreads = 0;
    // close index of the bracket opening at `open`
    const closeOf = (t: string, open: number) => {
      let d = 0;
      for (let i = open; i < t.length; i++) {
        if ('{(['.includes(t[i])) d++;
        else if ('})]'.includes(t[i]) && --d === 0) return i;
      }
      return -1;
    };
    // checks the spreads at the TOP level of one object literal body. Only those become columns;
    // `{ metadata: { ...metadata } }` spreads into one jsonb value and is skipped.
    const checkObjectBody = (body: string, at: number) => {
      let depth = 0;
      for (let i = 0; i < body.length; i++) {
        const ch = body[i];
        if ('{(['.includes(ch)) { depth++; continue; }
        if ('})]'.includes(ch)) { depth--; continue; }
        if (depth !== 0 || !body.startsWith('...', i)) continue;
        if (body[i + 3] === '(') {
          // a conditional spread is accepted only as `cond ? { ... } : { ... }` — both arms literal objects, each checked
          const end = closeOf(body, i + 3);
          const inner = body.slice(i + 4, end).trim();
          const t = /^[\w.!]+\s*\?\s*\{/.exec(inner);
          const thenOpen = t ? t[0].length - 1 : -1;
          const thenClose = t ? closeOf(inner, thenOpen) : -1;
          const rest = thenClose > 0 ? inner.slice(thenClose + 1).trim() : '';
          if (!t || !rest.startsWith(':') || !rest.slice(1).trim().startsWith('{') || !rest.trim().endsWith('}')) {
            offenders.push(`unchecked spread expression "${body.slice(i, i + 40)}" in .set at offset ${at}`);
          } else {
            checkObjectBody(inner.slice(thenOpen + 1, thenClose), at);
            const elseBody = rest.slice(1).trim();
            checkObjectBody(elseBody.slice(1, -1), at);
            conditionalSpreads++;
          }
          i = end;
          continue;
        }
        const s = /^\.\.\.([\w.]+)(\()?/.exec(body.slice(i));
        if (!s) { offenders.push(`unnamed spread "${body.slice(i, i + 40)}" in .set at offset ${at}`); continue; }
        const name = s[1];
        if (name === 'stripCalibrationEpoch' && s[2]) { topLevelSpreads++; continue; }
        if (stripped.has(name)) continue;
        offenders.push(`...${name} in .set at offset ${at}`);
      }
    };
    for (const c of setCalls) {
      // a type cast (`{ ... } as any`) changes nothing at runtime; drop it before reading the shape
      const arg = c.arg.trim().replace(/\s+as\s+\w+$/, '');
      const bare = /^(\w+)$/.exec(arg);
      if (bare) { if (!stripped.has(bare[1])) offenders.push(arg); continue; }
      // the whole payload passed straight through the strip (updateClosedTrade)
      if (/^stripCalibrationEpoch\(\w+\)$/.test(arg)) { topLevelSpreads++; continue; }
      if (!arg.startsWith('{') || closeOf(arg, 0) !== arg.length - 1) {
        offenders.push(`.set argument is neither a literal object nor a bare name at offset ${c.at}`);
        continue;
      }
      checkObjectBody(arg.slice(1, -1), c.at);
    }
    // positive control: the conditional-spread branch is exercised (closePaperXstockTrade's metadata merge)
    expect(conditionalSpreads).toBeGreaterThanOrEqual(1);
    expect(offenders).toEqual([]);
    // positive control: the scan reaches the stripped payloads (updateClosedTrade, updateActiveOpenPosition and both
    // pending-maker transitions)
    expect(topLevelSpreads).toBeGreaterThanOrEqual(4);
  });

  it('the VTS open-trade UPDATEs never name calibration_epoch', () => {
    const vts = SRC('services/vts-trade-persistence.ts');
    const updates = vts.match(/UPDATE vts_open_trades[\s\S]*?(?:`|WHERE)/g) ?? [];
    expect(updates.length, 'positive control: the UPDATEs are found').toBeGreaterThan(0);
    expect(updates.filter((u) => /calibration_epoch/.test(u))).toEqual([]);
  });
});
