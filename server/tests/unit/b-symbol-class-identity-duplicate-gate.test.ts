// B-SYMBOL-CLASS-IDENTITY (sprint row 19, #1024) — plan item P17, OBJ-5: the RTB duplicate gate and its holder
// lookup match the open-position key (symbol, asset_class, mode).
//
// P15 moved the database's one-open-position rule to (symbol, asset_class, mode). The RTB gate one step before it
// still asked "is anything open on this ticker?" and its paper branch read every mode's rows, so a held DASH coin
// would refuse a DASH xStock signal (and the reverse) even though the database would now admit both. This fence pins
// the three places that must agree with the key:
//   F-1  storage.hasActivePair takes the class and filters the open-position table on symbol, class AND mode;
//   F-2  its trades-table branch filters on the class as well;
//   F-3  the RTB gate passes the validated stamp (resolvedAssetClass), and the holder lookup matches class and mode.
// The behaviour on a real Postgres is D-5 in server/tests/integration/b-symbol-class-identity-open-key-db.test.ts.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8').replace(/\r\n/g, '\n');

/** The body of DatabaseStorage.hasActivePair, from its signature to the next method's signature. */
export function hasActivePairBody(src: string): string {
  const start = src.indexOf('  async hasActivePair(');
  if (start < 0) return '';
  const next = src.indexOf('\n  async ', start + 1);
  return src.slice(start, next < 0 ? undefined : next);
}

/** The paper branch's query (the active_open_positions read) and the trades read, as two strings. */
export function branches(body: string): { paper: string; trades: string } {
  const p = body.indexOf('.from(activeOpenPositions)');
  const t = body.indexOf('.from(trades)');
  return {
    paper: p < 0 ? '' : body.slice(p, body.indexOf('.limit(', p)),
    trades: t < 0 ? '' : body.slice(t, body.indexOf('.limit(', t) < 0 ? undefined : body.indexOf('.limit(', t)),
  };
}

export function gateFindings(storageSrc: string, rtbSrc: string): string[] {
  const out: string[] = [];
  const body = hasActivePairBody(storageSrc);
  if (!/async hasActivePair\(symbol: string, assetClass: AssetClass, mode: 'live' \| 'paper'\)/.test(body)) out.push('F-1 signature');
  if (!/hasActivePair\(symbol: string, assetClass: AssetClass, mode: 'live' \| 'paper'\): Promise<boolean>;/.test(storageSrc)) out.push('F-1 interface');
  const { paper, trades } = branches(body);
  if (!paper.includes('eq(activeOpenPositions.symbol, normalizedSymbol)')) out.push('F-1 paper symbol');
  if (!paper.includes('eq(activeOpenPositions.assetClass, assetClass)')) out.push('F-1 paper class');
  if (!paper.includes('eq(activeOpenPositions.mode, mode)')) out.push('F-1 paper mode');
  if (!trades.includes('eq(trades.assetClass, assetClass)')) out.push('F-2 trades class');
  if (!trades.includes('eq(trades.mode, mode)')) out.push('F-2 trades mode');
  const calls = rtbSrc.match(/storage\.hasActivePair\([^)]*\)/g) ?? [];
  if (calls.length !== 1 || calls[0] !== 'storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode)') out.push('F-3 gate call');
  if (!rtbSrc.includes('_open.find(p => p.symbol === normalizedSymbol && p.assetClass === resolvedAssetClass && p.mode === input.mode)')) out.push('F-3 holder');
  return out;
}

const STORAGE = read('server/storage.ts');
const RTB = read('server/core/rtb/ready_to_buy_service.ts');

describe('B-SYMBOL-CLASS-IDENTITY P17 — the duplicate gate matches the open-position key', () => {
  it('the instruments are found (positive control for the extractors)', () => {
    expect(hasActivePairBody(STORAGE).length).toBeGreaterThan(200);
    const { paper, trades } = branches(hasActivePairBody(STORAGE));
    expect(paper).toContain('.from(activeOpenPositions)');
    expect(trades).toContain('.from(trades)');
  });

  it('F-1..F-3 hold at the source', () => {
    expect(gateFindings(STORAGE, RTB)).toEqual([]);
  });

  it('mutation controls: each removed filter is caught', () => {
    // B-MUTATION-ANCHOR-CHECK P-7: each of the 5 mutating arms asserts its anchor occurs EXACTLY once in the
    // region it mutates (was includes(), which a MULTIPLE passes while replace() hits only the first occurrence).
    // The three F-1/F-2 filters occur 4, 3 and 1 times in the whole of storage.ts, so those arms are scoped to the
    // hasActivePair body that gateFindings grades, and the mutated body is spliced back in at its one position.
    const once = (src: string, s: string) => { expect(src.split(s).length - 1).toBe(1); return s; };
    const drop = (src: string, s: string) => {
      const body = once(src, hasActivePairBody(src));
      const at = src.indexOf(body);
      return src.slice(0, at) + body.replace(once(body, s), '') + src.slice(at + body.length);
    };
    expect(gateFindings(drop(STORAGE, 'eq(activeOpenPositions.assetClass, assetClass),'), RTB)).toEqual(['F-1 paper class']);
    expect(gateFindings(drop(STORAGE, 'eq(activeOpenPositions.mode, mode),'), RTB)).toEqual(['F-1 paper mode']);
    expect(gateFindings(drop(STORAGE, 'eq(trades.assetClass, assetClass),'), RTB)).toEqual(['F-2 trades class']);
    const symbolOnlyGate = RTB.replace(once(RTB, 'storage.hasActivePair(normalizedSymbol, resolvedAssetClass, input.mode)'), 'storage.hasActivePair(normalizedSymbol, input.mode)');
    expect(gateFindings(STORAGE, symbolOnlyGate)).toEqual(['F-3 gate call']);
    const symbolOnlyHolder = RTB.replace(once(RTB, ' && p.assetClass === resolvedAssetClass && p.mode === input.mode'), '');
    expect(gateFindings(STORAGE, symbolOnlyHolder)).toEqual(['F-3 holder']);
  });
});
