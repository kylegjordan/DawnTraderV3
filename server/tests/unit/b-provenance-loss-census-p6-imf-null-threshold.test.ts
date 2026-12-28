/**
 * B-PROVENANCE-LOSS-CENSUS P6 (row 123, census lead F5; CLAUDE.md rule 15).
 *
 * The xStock family IMF used to turn a missing `screener_filters` threshold into a literal that makes its gate
 * pass (`lqMin ?? '0'`, `vnMax ?? '999'`, `corrMax ?? '0.95'`, `diMin ?? '0'`, `diMax ?? '100'`). It now refuses
 * that family on a named arm with its own counter. These cases pin: the reader, the refusal arm and its
 * counters, that a refused family is evaluated but never passed, the warn-once, and that a complete row still
 * evaluates exactly as before.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'fs';
import { resolve as resolvePath } from 'path';

// The evaluator falls back to a database lookup only for a path missing from the preloaded map. Every case
// preloads all five paths, so a lookup here is a test fault.
vi.mock('../../storage.js', () => ({
  storage: {
    getScreenerFilters: () => {
      throw new Error('test fault: database lookup for a preloaded family path');
    },
  },
}));

import { evaluateXstockFamilyIMF, readFamilyThresholds } from '../../asset_classes/xstock_spot/imf-evaluator';

const PATHS = ['vts_trend', 'vts_reversal', 'vts_breakout', 'vts_oscillator', 'vts_strong_trend'];

// Wide-open thresholds: any pair passes every gate.
const OPEN = { lqMin: '0', vnMax: '999', corrMax: '1.5', diMin: '0', diMax: '100' };

function bars(n = 30) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const c = 100 + i * 0.5 + (i % 3) * 0.2;
    out.push({ timestamp: 1_700_000_000_000 + i * 900_000, open: c - 0.1, high: c + 0.3, low: c - 0.3, close: c, volume: 1000 });
  }
  return out as any;
}

function families(overrides: Record<string, Record<string, unknown>> = {}) {
  const m = new Map<string, any>();
  for (const p of PATHS) m.set(p, { ...OPEN, ...(overrides[p] ?? {}) });
  return m;
}

describe('readFamilyThresholds', () => {
  it('reads five finite thresholds from strings or numbers', () => {
    const r = readFamilyThresholds({ lqMin: '1.5', vnMax: 0.02, corrMax: '0.9', diMin: '10', diMax: 90 });
    expect(r).toEqual({ ok: true, thresholds: { lqMin: 1.5, vnMax: 0.02, corrMax: 0.9, diMin: 10, diMax: 90 } });
  });

  it('names every missing or non-finite threshold', () => {
    const r = readFamilyThresholds({ lqMin: null, vnMax: undefined, corrMax: '', diMin: 'abc', diMax: '100' });
    expect(r).toEqual({ ok: false, missing: ['lqMin', 'vnMax', 'corrMax', 'diMin'] });
  });

  it('treats a zero as a value, not as missing', () => {
    expect(readFamilyThresholds({ lqMin: '0', vnMax: '0', corrMax: 0, diMin: '0', diMax: '0' }).ok).toBe(true);
  });
});

describe('evaluateXstockFamilyIMF — the null-threshold refusal arm', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('a complete wide-open row set passes every family (control)', async () => {
    const r = await evaluateXstockFamilyIMF('AAPLx', bars(), 'paper', families());
    expect(r.passedFamilies).toEqual(PATHS);
    expect(r.perMetric.refusedNullThreshold).toBe(0);
    expect(r.perMetric.total).toBe(5);
  });

  it('refuses the one family with a missing threshold, counts it on its own arm, and passes the rest', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // vnMax missing on vts_breakout: under the old fallback (999) it would have passed.
    const r = await evaluateXstockFamilyIMF('AAPLx', bars(), 'live', families({ vts_breakout: { vnMax: null } }));
    expect(r.passedFamilies).toEqual(PATHS.filter((p) => p !== 'vts_breakout'));
    expect(r.perMetric.refusedNullThreshold).toBe(1);
    expect(r.perMetric.total).toBe(5); // evaluated, not dropped into the not-evaluated bucket
    expect(r.perMetric.passed + r.perMetric.refusedNullThreshold).toBe(5);
    expect(r.perFamily.vts_breakout).toMatchObject({ evaluated: 1, refusedNullThreshold: 1, passed: 0 });
    expect(r.counters.vts_breakout_evaluated).toBe(1);
    expect(r.counters.vts_breakout_passed).toBe(0);
    expect(r.counters.vts_breakout_refused_null_threshold).toBe(1);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0][0])).toMatch(/refused-null-threshold.*path=vts_breakout.*missing=vnMax/);
  });

  it('warns once per mode and path, but counts every refusal', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const fam = families({ vts_oscillator: { diMax: undefined } });
    const a = await evaluateXstockFamilyIMF('AAPLx', bars(), 'paper', fam);
    const b = await evaluateXstockFamilyIMF('MSFTx', bars(), 'paper', fam);
    expect(a.perMetric.refusedNullThreshold).toBe(1);
    expect(b.perMetric.refusedNullThreshold).toBe(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('a pair failing only a real threshold still fails that metric, not the refusal arm', async () => {
    const r = await evaluateXstockFamilyIMF('AAPLx', bars(), 'paper', families({ vts_trend: { vnMax: '-1' } }));
    expect(r.perFamily.vts_trend).toMatchObject({ failedVN: 1, refusedNullThreshold: 0, passed: 0 });
  });
});

// Langston Step-4 condition: the refusal must be readable at GET /api/xstocks/filter-diagnostics. Both builders
// are nested inside the route handler, so this reads the route source, as the wiring fences do.
describe('the filter-diagnostics route carries the refusal count', () => {
  const routes = readFileSync(resolvePath(__dirname, '../../routes.ts'), 'utf8');
  function body(name: string): string {
    const start = routes.indexOf(`function ${name}(`);
    expect(start).toBeGreaterThan(-1);
    const next = routes.indexOf('\n      function ', start + 1);
    return routes.slice(start, next === -1 ? undefined : next);
  }

  it('POSITIVE CONTROL: the reader finds both builders and a field they already carry', () => {
    expect(body('buildImfFromCounters')).toContain('failedVN: perMetric.failedVN ?? 0');
    expect(body('buildFamilyPaths')).toContain('failedVN: f.failedVN ?? 0');
  });

  it('the global IMF and the per-family rows both pass refusedNullThreshold through', () => {
    expect(body('buildImfFromCounters')).toContain('refusedNullThreshold: perMetric.refusedNullThreshold ?? 0');
    expect(body('buildFamilyPaths')).toContain('refusedNullThreshold: f.refusedNullThreshold ?? 0');
  });
});
