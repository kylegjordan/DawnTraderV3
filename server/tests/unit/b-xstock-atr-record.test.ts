/**
 * B-XSTOCK-ATR-RECORD (KD-165, sprint row 196a) — the ATR record at open and at exit.
 * Plan: `Claude Comms and Packages/Scope Files/B_XSTOCK_ATR_RECORD_PRE_AUDIT.md` r2 (Step 2 PROCEED), tests T1, T2, T4,
 * T5, T6. T3 (the TEC exit-equivalence table under KD-36) is in `b-xstock-atr-record-tec.test.ts` because it mocks the
 * database module, which this file must not (it drives the real VTS runner's unpriced close).
 *
 * Behavioural where the code can be driven (the helper, the MCE getter, the VTS runner's archive write, the real
 * archiver's column mapping); source fences where a 6,000-line engine loop cannot be driven in a unit test (the
 * orchestrator's ATR resolution, the engine's open stamp and exit archive call).
 */
import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';

process.env.COINGECKO_API_TIER = process.env.COINGECKO_API_TIER ?? 'demo';

const h = vi.hoisted(() => ({
  archive: vi.fn(),
  markClosed: vi.fn(async (_id: string) => {}),
}));
vi.mock('../../services/data-archive/exit-decision-archiver.js', async (orig) => ({
  ...(await orig<typeof import('../../services/data-archive/exit-decision-archiver.js')>()),
  archiveExitDecision: (i: unknown) => h.archive(i),
}));
vi.mock('../../services/vts-trade-persistence.js', async (orig) => ({
  ...(await orig<typeof import('../../services/vts-trade-persistence.js')>()),
  markOpenTradeClosed: (id: string) => h.markClosed(id),
}));

import {
  ATR_AT_EXIT_MAX_AGE_MS, atrAtOpenStamp, buildAtrAtExitRecord, type AtrAtExitRecord,
} from '../../services/atr-record.js';
import { closeVtsTradeUnpriced } from '../../services/vts-runner.js';
import { getMarketContextEngine } from '../../services/market-context-engine.js';
import { assetSymbolKey } from '../../markets/asset-symbol-key.js';
import type { AssetClass } from '../../../shared/asset-classes.js';

const src = (p: string): string => readFileSync(join(process.cwd(), p), 'utf-8').replace(/\r\n/g, '\n');
const ORCH = src('server/services/signal-orchestrator.ts');
const ENGINE = src('server/services/active-execution-engine.ts');
const VTS = src('server/services/vts-runner.ts');
const MCE = src('server/services/market-context-engine.ts');

/** Write an MCE cache entry the way `computeContext` does: indicators.atr + timestamp, under the one key function. */
function seedContext(symbol: string, cls: AssetClass, atr: number, asOf: number, expiresAt: number): void {
  (getMarketContextEngine() as any).cache.set(assetSymbolKey(cls, symbol), {
    context: { indicators: { atr }, timestamp: asOf },
    expiresAt,
  });
}

beforeAll(() => {
  getMarketContextEngine()._clearCacheForTests();
});

// ─── T1 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('T1 — P1: the orchestrator resolves the open ATR as the target gate does', () => {
  it('the dispatched signal carries `marketContext?.atr ?? sizingContext.atr`, never the bare sizing ATR', () => {
    expect(ORCH).toMatch(/\n\s+atr: marketContext\?\.atr \?\? sizingContext\.atr,\n/);
    expect(ORCH).not.toMatch(/\n\s+atr: sizingContext\.atr,\n/);
  });
});

// ─── T2 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('T2 — P2: atr_at_open is written only for a positive finite ATR', () => {
  it('absent / zero / negative / NaN / Infinity / junk ⇒ no key at all', () => {
    for (const v of [undefined, null, 0, -1.2, NaN, Infinity, -Infinity, '', '  ', 'abc', {}, []]) {
      expect(atrAtOpenStamp(v)).toEqual({});
      expect('atr_at_open' in atrAtOpenStamp(v)).toBe(false);
    }
  });
  it('a positive finite number (or numeric string) ⇒ the key with that value', () => {
    expect(atrAtOpenStamp(0.4123)).toEqual({ atr_at_open: 0.4123 });
    expect(atrAtOpenStamp('1.75')).toEqual({ atr_at_open: 1.75 });
  });
  it('the engine stamps through the helper; the literal-0 fallback is gone', () => {
    expect(ENGINE).toMatch(/\.\.\.atrAtOpenStamp\(\(signal as any\)\?\.metadata\?\.atr\),/);
    expect(ENGINE).not.toMatch(/atr_at_open: \(signal as any\)\?\.metadata\?\.atr \?\? 0/);
    // the exit check still reads an absent key as 0, so a no-ATR open keeps the TEC floor (T3 covers the branch)
    // B-OUTCOME-CORPUS-CAPTURE P3: the read is now nullish (readMeasuredOr), still 0 for an absent key — identical
    // for ATR because the writer above never stores a 0.
    expect(ENGINE).toMatch(/const atrAtOpen = readMeasuredOr\(metadata\?\.atr_at_open, 0\);/);
  });
});

// ─── T4 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('T4 — P6/P7: the VTS controls are unchanged', () => {
  it('the VTS shadow keeps `atrAtOpen ?? 0` at both TEC call sites and passes useTrailing: true', () => {
    expect(VTS.match(/atr: trade\.atrAtOpen \?\? 0,/g) ?? []).toHaveLength(2);
    expect(VTS.match(/useTrailing: true,/g) ?? []).toHaveLength(2);
  });
  it('the VTS open still takes its ATR from the MCE context, not this batch', () => {
    expect(VTS).toMatch(/atrAtOpen: mceContext\.indicators\.atr,/);
  });
});

// ─── T5 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('T5 — P3: MarketContextEngine.getLastContextAtr', () => {
  beforeEach(() => getMarketContextEngine()._clearCacheForTests());
  const now = Date.parse('2026-12-04T15:00:00Z');

  it('fresh entry ⇒ its atr and timestamp', () => {
    seedContext('AAPLx/USD', 'xstock_spot', 1.23, now - 60_000, now + 30_000);
    expect(getMarketContextEngine().getLastContextAtr('AAPLx/USD', 'xstock_spot')).toEqual({ atr: 1.23, asOf: now - 60_000 });
  });
  it('an EXPIRED entry is still returned (the TTL is for decisions, not the record) — control: getCachedContext refuses it', () => {
    seedContext('AAPLx/USD', 'xstock_spot', 1.23, now - 3_600_000, Date.now() - 1);
    const mce = getMarketContextEngine();
    expect(mce.getCachedContext('AAPLx/USD', 'xstock_spot')).toBeNull();
    expect(mce.getLastContextAtr('AAPLx/USD', 'xstock_spot')).toEqual({ atr: 1.23, asOf: now - 3_600_000 });
  });
  it('missing entry, other class, or an entry with no ATR number ⇒ null', () => {
    const mce = getMarketContextEngine();
    expect(mce.getLastContextAtr('AAPLx/USD', 'xstock_spot')).toBeNull();
    seedContext('AAPLx/USD', 'xstock_spot', 1.23, now, now + 30_000);
    expect(mce.getLastContextAtr('AAPLx/USD', 'crypto_spot')).toBeNull();
    mce._seedCacheForTests('MSFTx/USD', 'xstock_spot', 'RANGE_BOUND_STABLE', 50); // regime-only seed, no indicators
    expect(mce.getLastContextAtr('MSFTx/USD', 'xstock_spot')).toBeNull();
  });
  it('reading never writes or evicts', () => {
    seedContext('AAPLx/USD', 'xstock_spot', 1.23, now, Date.now() - 1);
    const cache = (getMarketContextEngine() as any).cache as Map<string, unknown>;
    const before = cache.size;
    getMarketContextEngine().getLastContextAtr('AAPLx/USD', 'xstock_spot');
    getMarketContextEngine().getLastContextAtr('NOPE/USD', 'xstock_spot');
    expect(cache.size).toBe(before);
    expect(MCE).toMatch(/getLastContextAtr\(symbol: string, assetClass: AssetClass\): \{ atr: number; asOf: number \} \| null \{/);
  });
});

// ─── T6 ────────────────────────────────────────────────────────────────────────────────────────────────────────────
describe('T6 — P4/P5: the exit record, C-2 and C-3', () => {
  const now = Date.parse('2026-12-04T15:00:00Z');
  type Case = { name: string; lookup: { atr: number; asOf: number } | null };
  const CASES: Case[] = [
    { name: 'fresh', lookup: { atr: 0.8, asOf: now - 120_000 } },
    { name: 'at the bound', lookup: { atr: 0.8, asOf: now - ATR_AT_EXIT_MAX_AGE_MS } },
    { name: 'stale', lookup: { atr: 0.8, asOf: now - ATR_AT_EXIT_MAX_AGE_MS - 1 } },
    { name: 'missing', lookup: null },
    { name: 'zero atr', lookup: { atr: 0, asOf: now - 1_000 } },
    { name: 'NaN as-of', lookup: { atr: 0.8, asOf: NaN } },
  ];

  /** C-2: a value is never written without its as-of. */
  const c2Holds = (r: AtrAtExitRecord): boolean => r.atrAtExit === null || r.snapshot.atrAtExitAsOf !== null;

  it('the three sources, by case', () => {
    const by = Object.fromEntries(CASES.map(c => [c.name, buildAtrAtExitRecord(c.lookup, 0.5, now)]));
    expect(by['fresh']).toEqual({ atrAtExit: 0.8, snapshot: { atrAtOpen: 0.5, atrAtExitSource: 'mce_context', atrAtExitAsOf: now - 120_000, atrAtExitStaleValue: null } });
    expect(by['at the bound'].snapshot.atrAtExitSource).toBe('mce_context');
    expect(by['missing']).toEqual({ atrAtExit: null, snapshot: { atrAtOpen: 0.5, atrAtExitSource: 'mce_no_context', atrAtExitAsOf: null, atrAtExitStaleValue: null } });
    expect(by['zero atr'].atrAtExit).toBeNull();
    expect(by['zero atr'].snapshot.atrAtExitSource).toBe('mce_no_context');
    expect(by['NaN as-of'].atrAtExit).toBeNull();
    expect(by['NaN as-of'].snapshot.atrAtExitAsOf).toBeNull();
  });

  it('C-3: stale ⇒ atr_at_exit NULL, the value kept as atrAtExitStaleValue, as-of kept', () => {
    const r = buildAtrAtExitRecord(CASES[2].lookup, undefined, now);
    expect(r).toEqual({
      atrAtExit: null,
      snapshot: { atrAtOpen: null, atrAtExitSource: 'mce_context_stale', atrAtExitAsOf: now - ATR_AT_EXIT_MAX_AGE_MS - 1, atrAtExitStaleValue: 0.8 },
    });
  });

  it('atrAtOpen in the snapshot: positive finite or null, never 0', () => {
    for (const v of [undefined, null, 0, -1, NaN, 'x']) expect(buildAtrAtExitRecord(null, v, now).snapshot.atrAtOpen).toBeNull();
    expect(buildAtrAtExitRecord(null, '0.25', now).snapshot.atrAtOpen).toBe(0.25);
  });

  it('C-2 fence: holds on every case — and a mutant helper that drops the as-of FAILS it', () => {
    for (const c of CASES) expect(c2Holds(buildAtrAtExitRecord(c.lookup, 0.5, now))).toBe(true);
    // the mutant: identical except the as-of is not carried. The fence must catch it on the fresh case.
    const mutant = (l: Case['lookup'], o: unknown, t: number): AtrAtExitRecord => {
      const r = buildAtrAtExitRecord(l, o, t);
      return { ...r, snapshot: { ...r.snapshot, atrAtExitAsOf: null } };
    };
    expect(CASES.map(c => c2Holds(mutant(c.lookup, 0.5, now)))).toContain(false);
    expect(c2Holds(mutant(CASES[0].lookup, 0.5, now))).toBe(false);
  });

  describe('the VTS runner writes it (P5) — driven through the real unpriced close', () => {
    beforeEach(() => {
      h.archive.mockReset();
      getMarketContextEngine()._clearCacheForTests();
    });
    const trade = (over: Record<string, unknown> = {}): any => ({
      id: `vts_xstock_spot_1_${Math.random().toString(36).slice(2)}`, symbol: 'NVDAx/USD', strategy: 'sma_trend_ride',
      assetClass: 'xstock_spot', entryPrice: 180, stopLoss: 175, takeProfit: 190, positionSize: 100,
      regime: 'strong_bull_trend', openedAt: Date.now() - 8 * 86400_000, atrAtOpen: 1.9, ...over,
    });
    async function closeAndRead(t: any): Promise<any> {
      await closeVtsTradeUnpriced(t.id, t, 'clamp_no_bid', Date.now(), '8d 0h');
      await vi.waitFor(() => expect(h.archive).toHaveBeenCalledTimes(1));
      return h.archive.mock.calls[0][0];
    }

    it('fresh context ⇒ atrAtExit = the value, source mce_context, as-of set', async () => {
      const asOf = Date.now() - 60_000;
      seedContext('NVDAx/USD', 'xstock_spot', 2.05, asOf, Date.now() - 1); // expired TTL, still the record
      const row = await closeAndRead(trade());
      expect(row.atrAtExit).toBe(2.05);
      expect(row.stateSnapshot).toMatchObject({ atrAtOpen: 1.9, atrAtExitSource: 'mce_context', atrAtExitAsOf: asOf, atrAtExitStaleValue: null });
    });
    it('stale context ⇒ atrAtExit undefined (→ NULL), stale value kept', async () => {
      const asOf = Date.now() - ATR_AT_EXIT_MAX_AGE_MS - 60_000;
      seedContext('NVDAx/USD', 'xstock_spot', 2.05, asOf, Date.now() - 1);
      const row = await closeAndRead(trade());
      expect(row.atrAtExit).toBeUndefined();
      expect(row.stateSnapshot).toMatchObject({ atrAtExitSource: 'mce_context_stale', atrAtExitAsOf: asOf, atrAtExitStaleValue: 2.05 });
    });
    it('no context ⇒ atrAtExit undefined, source mce_no_context', async () => {
      const row = await closeAndRead(trade());
      expect(row.atrAtExit).toBeUndefined();
      expect(row.stateSnapshot).toMatchObject({ atrAtExitSource: 'mce_no_context', atrAtExitAsOf: null, atrAtExitStaleValue: null });
    });
    it('reads under the CARRIED class — a crypto context for the same ticker is not used', async () => {
      seedContext('NVDAx/USD', 'crypto_spot', 9.99, Date.now() - 1_000, Date.now() + 60_000);
      const row = await closeAndRead(trade());
      expect(row.assetClass).toBe('xstock_spot');
      expect(row.atrAtExit).toBeUndefined();
      expect(row.stateSnapshot.atrAtExitSource).toBe('mce_no_context');
    });
    it('C-2 at the writer: on every case a non-null atrAtExit carries a non-null as-of', async () => {
      const seeds: Array<null | number> = [60_000, ATR_AT_EXIT_MAX_AGE_MS + 60_000, null];
      for (const age of seeds) {
        h.archive.mockReset();
        getMarketContextEngine()._clearCacheForTests();
        if (age !== null) seedContext('NVDAx/USD', 'xstock_spot', 2.05, Date.now() - age, Date.now() + 60_000);
        const row = await closeAndRead(trade());
        if (row.atrAtExit !== undefined && row.atrAtExit !== null) expect(row.stateSnapshot.atrAtExitAsOf).not.toBeNull();
      }
    });
  });

  describe('the real archiver maps it: undefined → SQL NULL, never 0', () => {
    it('atr_at_exit column and the snapshot keys', async () => {
      vi.resetModules();
      const enqueue = vi.fn();
      vi.doMock('../../services/data-archive/archive-batch-writer.js', () => ({
        enqueueArchiveRow: (t: string, r: unknown) => enqueue(t, r),
        registerArchiveTable: () => undefined,
      }));
      vi.doMock('../../services/data-archive/archive-config.js', () => ({
        getArchiveConfig: () => ({ exitDecisionEnabled: true }),
      }));
      const { archiveExitDecision } = await vi.importActual<typeof import('../../services/data-archive/exit-decision-archiver.js')>(
        '../../services/data-archive/exit-decision-archiver.js',
      );
      const base = {
        mode: 'paper' as const, tradeId: 't1', symbol: 'NVDAx/USD', exchange: 'kraken', assetClass: 'xstock_spot' as const,
        source: 'active-execution-engine' as const, exitReason: 'SL_hit' as const,
      };
      const stale = buildAtrAtExitRecord({ atr: 2.05, asOf: now - ATR_AT_EXIT_MAX_AGE_MS - 1 }, 1.9, now);
      archiveExitDecision({ ...base, atrAtExit: stale.atrAtExit ?? undefined, stateSnapshot: { ...stale.snapshot } });
      const fresh = buildAtrAtExitRecord({ atr: 2.05, asOf: now - 1_000 }, 1.9, now);
      archiveExitDecision({ ...base, atrAtExit: fresh.atrAtExit ?? undefined, stateSnapshot: { ...fresh.snapshot } });
      expect(enqueue).toHaveBeenCalledTimes(2);
      const [rowStale, rowFresh] = enqueue.mock.calls.map(c => c[1]);
      expect(rowStale.atr_at_exit).toBeNull();
      expect(rowStale.atr_at_exit).not.toBe(0);
      expect(rowStale.state_snapshot).toMatchObject({ schema_version: 2, atrAtOpen: 1.9, atrAtExitSource: 'mce_context_stale', atrAtExitStaleValue: 2.05 });
      expect(rowFresh.atr_at_exit).toBe(2.05);
      expect(rowFresh.state_snapshot).toMatchObject({ atrAtExitSource: 'mce_context', atrAtExitAsOf: now - 1_000 });
      vi.doUnmock('../../services/data-archive/archive-batch-writer.js');
      vi.doUnmock('../../services/data-archive/archive-config.js');
    });
  });

  it('the engine writes it through the same helper from ONE getter call (P4 source fence)', () => {
    expect(ENGINE).toMatch(/import \{ atrAtOpenStamp, buildAtrAtExitRecord \} from '\.\/atr-record';/);
    expect(ENGINE).toMatch(/const _atrExit = buildAtrAtExitRecord\(\s*getMarketContextEngine\(\)\.getLastContextAtr\(position\.symbol, assetClass\),/);
    expect(ENGINE).toMatch(/atrAtExit: _atrExit\.atrAtExit \?\? undefined,/);
    expect(ENGINE).toMatch(/\.\.\._atrExit\.snapshot,/);
    expect(ENGINE.match(/getLastContextAtr\(/g) ?? []).toHaveLength(1);
    expect(VTS.match(/getLastContextAtr\(/g) ?? []).toHaveLength(1);
  });
});
