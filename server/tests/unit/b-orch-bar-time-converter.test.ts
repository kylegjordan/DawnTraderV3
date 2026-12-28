/**
 * B-ORCH-BAR-TIME (row 99c, #1274, KD-260) — the shared crypto bar converter (`ohlc-bars.ts`).
 *
 * P7 (converter): units, refusal on NaN / 0 / non-integer / missing time, the counter, the page called once per site,
 * and byte-identity with the VTS converter it replaced on readable bars. P3: the type fence. P9: the reader route.
 * P6: `parseCandles` has no wall-clock arm. P3's compiled fence: `server/tests/types/b-orch-bar-time.type-fence.ts`. The OBJ-3 mutation (drop `* 1000`) is proved by
 * `scripts/b-orch-bar-time/mutate-ohlc-bars.mjs` (manifest #51), registered in the mutation-anchor manifest.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

// Safety net: if a dynamic import ever resolves the REAL alert store, it writes here, never to a real path.
// (Measured while writing this file: two CONCURRENT dynamic imports of a vi.mock'd module let the second one
// reach the real store. The page test below therefore drives the two sites one after the other, and the
// last test asserts this file stayed empty.)
const { tmpAlerts } = vi.hoisted(() => {
  const { mkdtempSync: mk } = require('node:fs') as typeof import('node:fs');
  const { join: j } = require('node:path') as typeof import('node:path');
  const { tmpdir: t } = require('node:os') as typeof import('node:os');
  const f = j(mk(j(t(), 'b-orch-bar-time-')), 'system-alerts.jsonl');
  process.env.SYSTEM_ALERTS_FILE = f;
  return { tmpAlerts: f };
});

const addAlert = vi.fn(async (_opts: unknown) => ({}));
vi.mock('../../services/system-alerts.js', () => ({ addAlert: (o: unknown) => addAlert(o) }));

import {
  toOHLCSeries,
  ohlcSeriesAsDetectBars,
  getBarTimeContractCounts,
  __resetBarTimeContractForTest,
} from '../../services/ohlc-bars.js';
import type { KrakenCacheBar } from '../../services/ohlc-cache.js';
import type { OHLCData } from '../../types/market-regime.types.js';
import { parseCandles } from '../../strategies/strategy-helpers.js';

const T0 = 1_766_448_000; // 2025-12-23T00:00:00Z, epoch SECONDS (Kraken OHLC index [0])

function bar(i: number, over: Partial<KrakenCacheBar> = {}): KrakenCacheBar {
  const p = 100 + i;
  return {
    time: T0 + i * 3600,
    open: String(p),
    high: String(p + 1.5),
    low: String(p - 1.25),
    close: String(p + 0.5),
    vwap: String(p + 0.25),
    volume: String(1000 + i),
    count: 42,
    ...over,
  };
}
const bars = (n: number) => Array.from({ length: n }, (_, i) => bar(i));
const ctx = { site: 'orchestrator_quant_loop' as const, symbol: 'TEST/USD', interval: 60 };

/** The VTS converter this batch moved (vts-runner.ts fetchOHLCForPair at d9bbc0977), verbatim, for byte-identity. */
function legacyVtsConvert(ohlc: any[]): OHLCData[] {
  return ohlc.map((candle: any) => ({
    open: parseFloat(candle.open || candle[1]),
    high: parseFloat(candle.high || candle[2]),
    low: parseFloat(candle.low || candle[3]),
    close: parseFloat(candle.close || candle[4]),
    vwap: parseFloat(candle.vwap || candle[5] || 0) || undefined,
    volume: parseFloat(candle.volume || candle[6] || 0),
    timestamp:
      candle.timestamp != null ? candle.timestamp
      : candle.time != null ? candle.time * 1000
      : candle[0] != null ? candle[0] * 1000
      : NaN,
  }));
}

beforeEach(() => {
  __resetBarTimeContractForTest();
  addAlert.mockClear();
});

describe('toOHLCSeries — units', () => {
  it('writes timestamp in MILLISECONDS: every bar equals its venue time (seconds) × 1000', () => {
    const src = bars(5);
    const r = toOHLCSeries(src, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    r.series.forEach((b, i) => expect(b.timestamp).toBe(src[i].time * 1000));
    // the hybrid clock reads the last candle's time; pin it here, where its value is produced
    expect(r.series[r.series.length - 1].timestamp).toBe((T0 + 4 * 3600) * 1000);
  });

  it('parses prices to numbers, and an absent or zero vwap becomes undefined', () => {
    const r = toOHLCSeries([bar(0), bar(1, { vwap: '0.00000' })], ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.series[0]).toEqual({ open: 100, high: 101.5, low: 98.75, close: 100.5, vwap: 100.25, volume: 1000, timestamp: T0 * 1000 });
    expect(r.series[1].vwap).toBeUndefined();
  });

  it('is byte-identical to the VTS converter it replaced, on readable bars', () => {
    const src = bars(120);
    const r = toOHLCSeries(src, ctx);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(JSON.stringify(r.series)).toBe(JSON.stringify(legacyVtsConvert(src)));
  });
});

describe('toOHLCSeries — an unreadable bar time refuses the whole series (pre-audit §5.3)', () => {
  const cases: Array<[string, unknown]> = [
    ['NaN', NaN],
    ['zero', 0],
    ['negative', -5],
    ['non-integer', T0 + 0.5],
    ['missing', undefined],
    ['a string', String(T0)],
    ['Infinity', Infinity],
  ];
  for (const [label, t] of cases) {
    it(`refuses when one bar's time is ${label}; never drops it, never stamps it`, async () => {
      const src = bars(30);
      (src[17] as any).time = t;
      const r = toOHLCSeries(src, ctx);
      expect(r).toEqual({ ok: false, unreadable: 1, total: 30 });
      // let this case's page land before the next test starts (no cross-test same-tick import; Langston Step-4 residual)
      await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(1));
    });
  }

  it('counts refusals by site and interval, with unreadable bars and the last symbol', async () => {
    const bad = bars(10).map((b) => ({ ...b, time: NaN }));
    toOHLCSeries(bad, ctx);
    toOHLCSeries(bad, { ...ctx, symbol: 'OTHER/USD' });
    // the second site pages only after the first page landed: two same-tick dynamic imports of the mocked alert
    // module can let the second reach the real one under vitest (change list §7; Langston Step-4 C-4)
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(1));
    toOHLCSeries(bad, { site: 'vts_higher_tf', symbol: 'X/USD', interval: 240 });
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(2));
    toOHLCSeries(bars(10), ctx); // a readable series adds nothing
    const c = getBarTimeContractCounts();
    expect(Object.keys(c).sort()).toEqual(['orchestrator_quant_loop|60', 'vts_higher_tf|240']);
    expect(c['orchestrator_quant_loop|60']).toMatchObject({ refusals: 2, unreadableBarTimeSec: 20, lastSymbol: 'OTHER/USD' });
    expect(c['vts_higher_tf|240']).toMatchObject({ refusals: 1, unreadableBarTimeSec: 10, lastSymbol: 'X/USD' });
  });

  it('CONTROL: readable bars produce no count and no page', async () => {
    toOHLCSeries(bars(50), ctx);
    await new Promise((r) => setTimeout(r, 50));
    expect(getBarTimeContractCounts()).toEqual({});
    expect(addAlert).not.toHaveBeenCalled();
  });

  it('pages ONCE per site per process, critical, deduped by site', async () => {
    const bad = bars(10).map((b) => ({ ...b, time: 0 }));
    toOHLCSeries(bad, ctx);
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(1));
    toOHLCSeries(bad, ctx); // same site again: counted, not paged
    toOHLCSeries(bad, { ...ctx, site: 'market_scanner' });
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(2));
    await new Promise((r) => setTimeout(r, 50));
    expect(addAlert).toHaveBeenCalledTimes(2);
    expect(getBarTimeContractCounts()['orchestrator_quant_loop|60'].refusals).toBe(2);
    const first = addAlert.mock.calls[0][0] as any;
    expect(first).toMatchObject({ category: 'breakage', severity: 'critical', dedupe_key: 'bar-time-contract:orchestrator_quant_loop' });
    expect((addAlert.mock.calls[1][0] as any).dedupe_key).toBe('bar-time-contract:market_scanner');
  });

  it('logs ONE line per site per process, however many refusals (Step-4 C-2); the counter keeps every one', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const bad = bars(10).map((b) => ({ ...b, time: NaN }));
    for (let i = 0; i < 25; i++) toOHLCSeries(bad, { ...ctx, symbol: `P${i}/USD` });
    // sequential pages: two concurrent dynamic imports of the mocked alert module let the second reach the real one
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(1));
    toOHLCSeries(bad, { ...ctx, site: 'fx5_scanner' });
    await vi.waitFor(() => expect(addAlert).toHaveBeenCalledTimes(2));
    const lines = err.mock.calls.map((c) => String(c[0])).filter((l) => l.includes('REFUSED series'));
    err.mockRestore();
    expect(lines).toHaveLength(2);
    expect(lines[0]).toMatch(/site=orchestrator_quant_loop symbol=P0\/USD/);
    expect(lines[1]).toMatch(/site=fx5_scanner/);
    expect(getBarTimeContractCounts()['orchestrator_quant_loop|60'].refusals).toBe(25);
  });

  it('CONTROL: no page reached the real alert store (the throwaway file stays empty)', () => {
    expect(process.env.SYSTEM_ALERTS_FILE).toBe(tmpAlerts);
    expect(existsSync(tmpAlerts) ? readFileSync(tmpAlerts, 'utf8') : '').toBe('');
  });
});

describe('ohlcSeriesAsDetectBars — the one documented cast', () => {
  it('passes the same series through (no copy, no conversion)', () => {
    const r = toOHLCSeries(bars(3), ctx);
    if (!r.ok) throw new Error('unexpected refusal');
    expect(ohlcSeriesAsDetectBars(r.series) as unknown).toBe(r.series);
  });
});

describe('P3 — the type fence on the cache bar lives in a COMPILED file', () => {
  // tsconfig excludes **/*.test.ts, so an @ts-expect-error here would never be type-checked. The fence is in
  // server/tests/types/b-orch-bar-time.type-fence.ts, which the TypeScript baseline gate compiles (TS2578 if it breaks).
  const fence = readFileSync(join(__dirname, '../types/b-orch-bar-time.type-fence.ts'), 'utf8');
  it('holds both directives: no `timestamp` on a cache bar, and a cache bar array is not the converted series', () => {
    expect(fence.match(/^\s*\/\/ @ts-expect-error/gm)).toHaveLength(2);
    expect(fence).toMatch(/void bar\.timestamp;/);
    expect(fence).toMatch(/takesSeries\(bars\);/);
  });
  it('the tsconfig still compiles that file (server/** included, only *.test.ts excluded)', () => {
    const tsconfig = readFileSync(join(__dirname, '../../../tsconfig.json'), 'utf8');
    expect(tsconfig).toMatch(/"server\/\*\*\/\*"/);
    expect(tsconfig).toMatch(/"\*\*\/\*\.test\.ts"/);
  });
});

describe('P6 — parseCandles has no wall-clock arm', () => {
  it('a converted bar keeps its millisecond time; a Date gives getTime(); anything else is NaN', () => {
    const r = toOHLCSeries(bars(2), ctx);
    if (!r.ok) throw new Error('unexpected refusal');
    const out = parseCandles(r.series);
    expect(out[1].timestamp).toBe((T0 + 3600) * 1000);
    const asRow = [{ open: '1', high: '2', low: '0.5', close: '1.5', volume: '10', timestamp: new Date(T0 * 1000) }] as any;
    expect(parseCandles(asRow)[0].timestamp).toBe(T0 * 1000);
    const noTime = [{ open: '1', high: '2', low: '0.5', close: '1.5', volume: '10' }] as any;
    expect(Number.isNaN(parseCandles(noTime)[0].timestamp)).toBe(true);
  });
});

describe('P9 — GET /api/diagnostics/bar-time-contract, authenticated and read-only', () => {
  const routes = readFileSync(join(__dirname, '../../routes.ts'), 'utf8');
  const a = routes.indexOf("apiRouter.get('/diagnostics/bar-time-contract'");
  const end = routes.indexOf('\n  });', a);
  const body = routes.slice(a, end);
  it('CONTROL: the route body was located', () => {
    expect(a).toBeGreaterThan(0);
    expect(body.length).toBeGreaterThan(300);
  });
  it('is authenticated, reads the converter getter, and carries the process controls', () => {
    expect(body).toMatch(/bar-time-contract', authenticateToken/);
    expect(body).toMatch(/refusals: getBarTimeContractCounts\(\)/);
    expect(body).toMatch(/processPid: process\.pid/);
    expect(body).toMatch(/processUptimeSeconds: process\.uptime\(\)/);
    expect(body).toMatch(/res\.set\('Cache-Control', 'no-store, max-age=0'\)/);
  });
});
