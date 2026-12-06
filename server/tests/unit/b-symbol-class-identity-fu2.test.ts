/**
 * B-SYMBOL-CLASS-IDENTITY follow-up 2 (#1024) — the telemetry store is keyed by instrument.
 *
 * Langston's C-1 (PROCEED on addendum r2, Discord 1578239493226504275): one ticker carried
 * by two classes must be two store entries, and each scanner instance must see only its own
 * class. Without (ii) a later change could re-merge the keys and no test would notice.
 *
 * Also here:
 *  - the BTC/XBT trace he asked for, with a positive control: every Kraken spelling of
 *    bitcoin lands on ONE instrument key, and a different coin does not;
 *  - the hand-key fence (addendum §3 step 6): every keyed access to the two per-instrument
 *    maps goes through assetSymbolKey, and the fence is mutation-proved on a broken copy.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { seedFeeModelForTests } from '../helpers/fee-model-fixture.js';
import { TelemetryAggregatorService } from '../../services/telemetry-aggregator';
import { assetSymbolKey } from '../../markets/asset-symbol-key';

beforeAll(() => {
  seedFeeModelForTests();
});

const TICKER = 'CVX/USD'; // Convex the coin and Chevron the xStock — a real collision pair

// A scored, non-default write (composite well away from the 0.5 M63 band).
const STRONG = { finalScore: 0.9, hybridScore: 0.8, regimeWeight: 0.9, predictiveConfidence: 0.7, pool: 'ideal' as const, caller: 'vts' };
// A write whose composite is exactly the 0.5 default, so the pair stays rotational.
const DEFAULT = { finalScore: 0.5, hybridScore: 0.5, regimeWeight: 0.5, predictiveConfidence: 0.5, pool: 'ideal' as const, caller: 'vts' };

function seedBothClasses(svc: TelemetryAggregatorService): void {
  svc.recordPairTelemetry(TICKER, { assetClass: 'crypto_spot', ...STRONG });
  svc.recordPairTelemetry(TICKER, { assetClass: 'xstock_spot', ...DEFAULT });
}

describe('B-SYMBOL-CLASS-IDENTITY follow-up 2 — same ticker, two classes (C-1)', () => {
  it('(i) one ticker written under two classes is two distinct store entries', () => {
    const svc = new TelemetryAggregatorService('crypto_spot');
    seedBothClasses(svc);
    expect(svc.getPairCount()).toBe(2);
    // The two entries carry their own scores, not a merged one.
    expect(svc.getCompositeScore('crypto_spot', TICKER)).toBeGreaterThan(0.6);
    expect(Math.abs(svc.getCompositeScore('xstock_spot', TICKER) - 0.5)).toBeLessThan(0.001);
    const classes = svc.getRankedPairs(10).filter(p => p.symbol === TICKER).map(p => p.assetClass).sort();
    expect(classes).toEqual(['crypto_spot', 'xstock_spot']);
  });

  it('(ii) a crypto_spot instance sees only its own class in getTopPairs and getAvailableIdealPoolCount', () => {
    const crypto = new TelemetryAggregatorService('crypto_spot');
    // Both classes scored strongly, so the class filter is the ONLY thing that can exclude one.
    crypto.recordPairTelemetry(TICKER, { assetClass: 'crypto_spot', ...STRONG });
    crypto.recordPairTelemetry(TICKER, { assetClass: 'xstock_spot', ...STRONG, finalScore: 0.95 });
    expect(crypto.getPairCount()).toBe(2);
    expect(crypto.getTopPairs(10)).toEqual([TICKER]);
    expect(crypto.getTopPairsWithPool(10)).toHaveLength(1);
    expect(crypto.getAvailableIdealPoolCount()).toBe(1);

    // Control: the same store contents read by an xstock_spot instance give the xStock entry,
    // so the crypto result above is the filter working, not a store that only holds one entry.
    const xstock = new TelemetryAggregatorService('xstock_spot');
    xstock.recordPairTelemetry(TICKER, { assetClass: 'crypto_spot', ...STRONG, finalScore: 0.1, hybridScore: 0.1, regimeWeight: 0.1, predictiveConfidence: 0.1 });
    xstock.recordPairTelemetry(TICKER, { assetClass: 'xstock_spot', ...STRONG });
    expect(xstock.getAvailableIdealPoolCount()).toBe(1);
    expect(xstock.getTopPairs(10)).toEqual([TICKER]);
    // And a class with no entries of its own sees nothing, though the ticker is in the store.
    const onlyXstock = new TelemetryAggregatorService('crypto_spot');
    onlyXstock.recordPairTelemetry(TICKER, { assetClass: 'xstock_spot', ...STRONG });
    expect(onlyXstock.getPairCount()).toBe(1);
    expect(onlyXstock.getTopPairs(10)).toEqual([]);
    expect(onlyXstock.getAvailableIdealPoolCount()).toBe(0);
  });

  it('(iii) getRotationalPairsWithPool resolves the scanner class key for the ticker', () => {
    // crypto entry is scored (so NOT rotational for crypto); xStock entry is at the 0.5 default
    // (so rotational for xStock). Each instance must pick its own entry for the same ticker.
    const allPairs = [TICKER, 'ZZZ/USD'];

    const crypto = new TelemetryAggregatorService('crypto_spot');
    seedBothClasses(crypto);
    const cryptoRot = crypto.getRotationalPairsWithPool(10, allPairs).map(p => p.symbol);
    expect(cryptoRot).toContain('ZZZ/USD'); // the instrument is working: an unscored pair rotates
    expect(cryptoRot).not.toContain(TICKER);

    const xstock = new TelemetryAggregatorService('xstock_spot');
    seedBothClasses(xstock);
    const xstockRot = xstock.getRotationalPairsWithPool(10, allPairs).map(p => p.symbol);
    expect(xstockRot).toContain(TICKER);
    expect(xstockRot).toContain('ZZZ/USD');
  });

  it('(iv) a class-less write is refused, counted, and leaves the store unchanged', () => {
    const svc = new TelemetryAggregatorService('crypto_spot');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      svc.recordPairTelemetry(TICKER, { assetClass: 'crypto_spot', ...STRONG });
      expect(svc.getPairCount()).toBe(1);
      const acceptedBefore = svc.getRecordCount();
      expect(svc.getRefusedNoClassCount()).toBe(0);

      // Untyped callers: missing class, and a value that is not a class.
      svc.recordPairTelemetry(TICKER, { ...STRONG } as any);
      svc.recordPairTelemetry(TICKER, { assetClass: 'equity' as any, ...STRONG });

      expect(svc.getRefusedNoClassCount()).toBe(2);
      expect(svc.getPairCount()).toBe(1);
      expect(svc.getRecordCount()).toBe(acceptedBefore); // refused writes are not accepted writes
      expect(warn.mock.calls.filter(c => String(c[0]).includes('[B-SYMBOL-CLASS-IDENTITY][Telemetry][REFUSED]'))).toHaveLength(2);
    } finally {
      warn.mockRestore();
    }
  });
});

describe('B-SYMBOL-CLASS-IDENTITY follow-up 2 — the BTC/XBT trace', () => {
  it('every Kraken spelling of bitcoin is one instrument key; another coin is not', () => {
    const spellings = ['BTC/USD', 'XBT/USD', 'XXBTZUSD', 'BTCUSD', 'XBTUSD'];
    const keys = new Set(spellings.map(s => assetSymbolKey('crypto_spot', s)));
    expect([...keys]).toEqual(['crypto_spot|BTC/USD']);
    // Positive control: the builder does distinguish instruments, so the collapse above is
    // canonicalisation of one coin, not a builder that maps everything to one key.
    expect(assetSymbolKey('crypto_spot', 'ETH/USD')).not.toBe('crypto_spot|BTC/USD');

    const svc = new TelemetryAggregatorService('crypto_spot');
    svc.recordPairTelemetry('XBT/USD', { assetClass: 'crypto_spot', ...STRONG });
    svc.recordPairTelemetry('XXBTZUSD', { assetClass: 'crypto_spot', ...STRONG });
    expect(svc.getPairCount()).toBe(1); // two spellings, one instrument
    expect(svc.getCompositeScore('crypto_spot', 'BTC/USD')).toBeGreaterThan(0.6);
    expect(svc.getCompositeScore('crypto_spot', 'ETH/USD')).toBe(0); // control: unwritten coin reads empty
    expect(svc.getTopPairs(10)).toEqual(['BTC/USD']);
  });
});

// ---------------------------------------------------------------------------------------------
// Hand-key fence (addendum §3 step 6).
// ---------------------------------------------------------------------------------------------
const MAPS = ['pairTelemetry', 'pairZScoreHistory'];

/** Returns every keyed access on the per-instrument maps whose key is not built by assetSymbolKey. */
function handKeyedAccesses(src: string): string[] {
  const bad: string[] = [];
  // The only local key variables allowed are ones assigned from assetSymbolKey(...).
  const builtVars = new Set<string>();
  for (const m of src.matchAll(/\b([A-Za-z_$][\w$]*)\s*=\s*assetSymbolKey\(/g)) builtVars.add(m[1]);
  const access = new RegExp(`\\.(${MAPS.join('|')})\\.(get|set|has|delete)\\(\\s*([^,)]+)`, 'g');
  for (const m of src.matchAll(access)) {
    const arg = m[3].trim();
    if (arg.startsWith('assetSymbolKey(')) continue;
    if (builtVars.has(arg)) continue;
    bad.push(m[0]);
  }
  // A key variable must never be reassigned from anything else.
  for (const v of builtVars) {
    // `=` not followed by `=` (so not a comparison), then the first non-space token must be the builder.
    const reassign = new RegExp(`\\b${v}\\s*=(?!=)\\s*(?!assetSymbolKey\\()\\S`, 'g');
    for (const m of src.matchAll(reassign)) bad.push(`${v} reassigned: ${m[0]}`);
  }
  return bad;
}

describe('B-SYMBOL-CLASS-IDENTITY follow-up 2 — hand-key fence', () => {
  const SRC = readFileSync(resolve(__dirname, '../../services/telemetry-aggregator.ts'), 'utf8');

  it('the fence sees the accesses it is guarding (non-vacuity)', () => {
    const access = new RegExp(`\\.(${MAPS.join('|')})\\.(get|set|has|delete)\\(`, 'g');
    expect([...SRC.matchAll(access)].length).toBeGreaterThanOrEqual(6);
  });

  it('every keyed access to the per-instrument maps uses an assetSymbolKey-built key', () => {
    expect(handKeyedAccesses(SRC)).toEqual([]);
  });

  it('mutation proof: a bare-ticker access is caught', () => {
    // B-MUTATION-ANCHOR-CHECK P-7: each of the 3 mutating arms asserts its anchor occurs EXACTLY once.
    const once = (s: string) => { expect(SRC.split(s).length - 1).toBe(1); return s; };
    const mutated = SRC.replace(
      once('this.pairTelemetry.get(assetSymbolKey(this.scanClass, symbol))'),
      'this.pairTelemetry.get(symbol)',
    );
    expect(mutated).not.toBe(SRC); // the replacement landed
    expect(handKeyedAccesses(mutated)).toEqual(['.pairTelemetry.get(symbol']);

    const mutatedZ = SRC.replace(once('this.pairZScoreHistory.get(key)'), 'this.pairZScoreHistory.get(symbol)');
    expect(mutatedZ).not.toBe(SRC);
    expect(handKeyedAccesses(mutatedZ)).toEqual(['.pairZScoreHistory.get(symbol']);

    // The key variable itself, built from a bare ticker instead of the builder.
    const mutatedKey = SRC.replace(once('key = assetSymbolKey(data.assetClass, symbol);'), 'key = assetSymbolKey(data.assetClass, symbol); key = symbol;');
    expect(mutatedKey).not.toBe(SRC);
    expect(handKeyedAccesses(mutatedKey)).toEqual(['key reassigned: key = s']);
  });
});
